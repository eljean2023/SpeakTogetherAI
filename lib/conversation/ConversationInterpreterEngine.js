import { getLanguage } from '../languages';
import { appendHistory } from '../storage/historyStorage';

/**
 * @typedef {'idle'|'listening'|'processing'|'translating'|'speaking'|'error'} EngineStatus
 * @typedef {'A'|'B'} Side
 *
 * @typedef {Object} Turn
 * @property {string} id
 * @property {Side} side
 * @property {string} languageCode - registry code of the speaker's language
 * @property {string} originalText
 * @property {string} translatedText
 * @property {number} timestamp
 *
 * @typedef {Object} EngineState
 * @property {boolean} sessionActive
 * @property {EngineStatus} status
 * @property {Turn[]} turns
 * @property {string} interimText - live partial transcript for the turn in progress
 * @property {string|null} error
 */

function makeTurnId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const FATAL_STT_ERRORS = new Set(['not-allowed', 'service-not-allowed']);

/**
 * Runs the conversation as one continuous session on a single shared
 * microphone: Microphone Stream -> Voice Activity Detection -> Speaker /
 * Language Detection -> Speech To Text -> Translation -> Text To Speech ->
 * Continue Listening.
 *
 * There is no per-turn "who's talking" input from the UI — start() begins a
 * session that keeps listening, detecting, translating and speaking turns
 * back to back until stop() is called. Voice activity / end-of-speech
 * detection is delegated to the STT provider's own endpointing (a final
 * result, or onEnd with no result after silence); speaker/language detection
 * is delegated entirely to the STT provider via the candidates list in
 * start() (see SpeechToTextProvider) so the detection strategy can be
 * swapped later without touching this engine.
 *
 * UI code should not talk to providers directly — it should use this engine
 * (typically through hooks/useConversationInterpreter.js) and subscribe to
 * state changes via subscribe().
 */
export class ConversationInterpreterEngine {
  /**
   * @param {{
   *   sttProvider: import('../providers/speechToText/SpeechToTextProvider').SpeechToTextProvider,
   *   translationProvider: import('../providers/translation/TranslationProvider').TranslationProvider,
   *   ttsProvider: import('../providers/textToSpeech/TextToSpeechProvider').TextToSpeechProvider,
   * }} providers
   */
  constructor({ sttProvider, translationProvider, ttsProvider }) {
    this.stt = sttProvider;
    this.translation = translationProvider;
    this.tts = ttsProvider;

    /** @type {{ languageA: string|null, languageB: string|null, speechRate: number, voiceByLanguage: Record<string,string> }} */
    this.config = {
      languageA: null,
      languageB: null,
      speechRate: 1,
      voiceByLanguage: {},
    };

    /** @type {EngineState} */
    this.state = {
      sessionActive: false,
      status: 'idle',
      turns: [],
      interimText: '',
      error: null,
    };

    /** @type {Set<() => void>} */
    this._listeners = new Set();
  }

  /** @param {() => void} listener */
  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  _emit() {
    this._listeners.forEach((listener) => listener());
  }

  /** @param {Partial<typeof this.config>} patch */
  updateConfig(patch) {
    this.config = { ...this.config, ...patch };
    this._emit();
  }

  getState() {
    return this.state;
  }

  _langsForSide(side) {
    const sourceCode = side === 'A' ? this.config.languageA : this.config.languageB;
    const targetCode = side === 'A' ? this.config.languageB : this.config.languageA;
    if (!sourceCode || !targetCode) {
      throw new Error('Both languages must be selected before starting a conversation.');
    }
    return { sourceLang: getLanguage(sourceCode), targetLang: getLanguage(targetCode) };
  }

  /** Whether the STT provider can listen for the given (registry) language code. */
  canListen(languageCode) {
    if (!languageCode || !this.stt.isSupported) return false;
    try {
      return this.stt.isSupported(getLanguage(languageCode).speechCode);
    } catch {
      return false;
    }
  }

  /** Starts the continuous conversation session. No-ops if already active. */
  start() {
    if (this.state.sessionActive) return;

    if (!this.config.languageA || !this.config.languageB) {
      this._setError(new Error('Both languages must be selected before starting a conversation.'));
      return;
    }

    this.state = {
      ...this.state,
      sessionActive: true,
      status: 'listening',
      error: null,
      interimText: '',
    };
    this._emit();
    this._listenForNextTurn();
  }

  /** Ends the conversation session and stops any in-flight listening. */
  stop() {
    if (this.stt.stop) this.stt.stop();
    this.state = {
      ...this.state,
      sessionActive: false,
      status: 'idle',
      interimText: '',
    };
    this._emit();
  }

  _listenForNextTurn() {
    if (!this.state.sessionActive) return;

    this.state = { ...this.state, status: 'listening', interimText: '', error: null };
    this._emit();

    const candidates = [
      { id: this.config.languageA, languageCode: getLanguage(this.config.languageA).speechCode },
      { id: this.config.languageB, languageCode: getLanguage(this.config.languageB).speechCode },
    ];

    this.stt.start({
      candidates,
      onResult: (text, isFinal, id) => {
        if (!isFinal) {
          this.state = { ...this.state, interimText: text };
          this._emit();
          return;
        }
        if (!text.trim()) return;
        const side = id === this.config.languageA ? 'A' : 'B';
        this._runTurn(side, text.trim());
      },
      onError: (err) => {
        const fatal = FATAL_STT_ERRORS.has(err.message);
        this._setError(err, { fatal });
      },
      onEnd: () => {
        // No result came back this round (e.g. silence) — just keep listening.
        if (this.state.sessionActive && (this.state.status === 'listening' || this.state.status === 'processing')) {
          this._listenForNextTurn();
        }
      },
      onSpeechEnd: () => {
        // The provider thinks the speaker just stopped talking and is
        // finalizing recognition — reflect that in the UI instead of still
        // showing "Listening…" while nothing new is happening.
        if (this.state.status === 'listening') {
          this.state = { ...this.state, status: 'processing' };
          this._emit();
        }
      },
    });
  }

  /**
   * Typed-text fallback for a language the STT provider can't listen for
   * (e.g. Haitian Creole in most browsers today). Cancels any in-progress
   * listening for this turn and runs the same translate/speak pipeline.
   * @param {string} languageCode - registry code of the language typed in
   * @param {string} text
   */
  submitText(languageCode, text) {
    if (!this.state.sessionActive || !text.trim()) return;
    if (this.state.status === 'translating' || this.state.status === 'speaking') return;

    if (this.stt.stop) this.stt.stop();
    const side = languageCode === this.config.languageA ? 'A' : 'B';
    this._runTurn(side, text.trim());
  }

  /**
   * Re-plays a past turn's translated audio without re-running recognition
   * or translation.
   * @param {string} turnId
   */
  replay(turnId) {
    const turn = this.state.turns.find((t) => t.id === turnId);
    if (!turn) return;

    const targetCode = turn.side === 'A' ? this.config.languageB : this.config.languageA;
    if (!targetCode) return;
    const targetLang = getLanguage(targetCode);

    this.tts.speak({
      text: turn.translatedText,
      languageCode: targetLang.speechCode,
      fallbackLanguageCode: targetLang.ttsFallback ? getLanguage(targetLang.ttsFallback).speechCode : undefined,
      rate: this.config.speechRate,
      voiceName: this.config.voiceByLanguage[targetLang.code],
    });
  }

  /**
   * @param {Side} side
   * @param {string} text
   */
  _runTurn(side, text) {
    let sourceLang, targetLang;
    try {
      ({ sourceLang, targetLang } = this._langsForSide(side));
    } catch (err) {
      this._setError(err);
      return;
    }

    this.state = { ...this.state, status: 'translating', interimText: '' };
    this._emit();

    this.translation
      .translate({ text, sourceLang: sourceLang.translateCode, targetLang: targetLang.translateCode })
      .then((translatedText) => {
        const turn = {
          id: makeTurnId(),
          side,
          languageCode: sourceLang.code,
          originalText: text,
          translatedText,
          timestamp: Date.now(),
        };
        this.state = { ...this.state, turns: [...this.state.turns, turn], status: 'speaking' };
        this._emit();

        appendHistory({
          originalText: text,
          translatedText,
          sourceLang: sourceLang.code,
          targetLang: targetLang.code,
        });

        this.tts.speak({
          text: translatedText,
          languageCode: targetLang.speechCode,
          fallbackLanguageCode: targetLang.ttsFallback ? getLanguage(targetLang.ttsFallback).speechCode : undefined,
          rate: this.config.speechRate,
          voiceName: this.config.voiceByLanguage[targetLang.code],
          onEnd: () => {
            if (this.state.sessionActive) {
              this._listenForNextTurn();
            } else {
              this.state = { ...this.state, status: 'idle' };
              this._emit();
            }
          },
        });
      })
      .catch((err) => this._setError(err));
  }

  /**
   * @param {Error} err
   * @param {{ fatal?: boolean }} [options]
   */
  _setError(err, { fatal = false } = {}) {
    this.state = { ...this.state, status: 'error', error: err.message };

    if (fatal) {
      this.state = { ...this.state, sessionActive: false };
      this._emit();
      return;
    }

    this._emit();
    if (this.state.sessionActive) this._listenForNextTurn();
  }
}
