import { getLanguage } from '../languages';
import { appendHistory } from '../storage/historyStorage';

/**
 * @typedef {'idle'|'listening'|'translating'|'speaking'|'error'} EngineStatus
 * @typedef {'A'|'B'} Side
 *
 * @typedef {Object} PanelState
 * @property {string} originalText
 * @property {string} translatedText
 *
 * @typedef {Object} EngineState
 * @property {EngineStatus} status
 * @property {Side|null} activeSide
 * @property {string|null} error
 * @property {PanelState} panelA
 * @property {PanelState} panelB
 */

const EMPTY_PANEL = { originalText: '', translatedText: '' };

/**
 * Orchestrates one full turn of the conversation: STT -> translation -> TTS.
 * Holds config for both sides of the conversation and enforces that only one
 * side can be listening/translating/speaking at a time, so the TTS output of
 * one side's turn can't be picked up by the other side's microphone.
 *
 * UI code should not talk to providers directly — it should use this engine
 * (typically through hooks/useConversationEngine.js) and subscribe to state
 * changes via subscribe().
 */
export class ConversationEngine {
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
      status: 'idle',
      activeSide: null,
      error: null,
      panelA: { ...EMPTY_PANEL },
      panelB: { ...EMPTY_PANEL },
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

  /**
   * @param {Side} side
   * @param {'originalText'|'translatedText'} field
   * @param {string} value
   */
  _setPanelText(side, field, value) {
    const key = side === 'A' ? 'panelA' : 'panelB';
    this.state = { ...this.state, [key]: { ...this.state[key], [field]: value } };
    this._emit();
  }

  /** @param {Error} err */
  _setError(err) {
    this.state = { ...this.state, status: 'error', error: err.message, activeSide: null };
    this._emit();
  }

  /** Whether the STT provider can be used for the given side (vs. a typed-text fallback). */
  canListen(side) {
    if (!this.stt.isSupported) return false;
    try {
      const { sourceLang } = this._langsForSide(side);
      return this.stt.isSupported(sourceLang.speechCode);
    } catch {
      return false;
    }
  }

  /** @param {Side} side */
  startTurn(side) {
    if (this.state.status !== 'idle') return;

    let sourceLang, targetLang;
    try {
      ({ sourceLang, targetLang } = this._langsForSide(side));
    } catch (err) {
      this._setError(err);
      return;
    }

    this.state = {
      ...this.state,
      status: 'listening',
      activeSide: side,
      error: null,
      [side === 'A' ? 'panelA' : 'panelB']: { originalText: '', translatedText: '' },
    };
    this._emit();

    this.stt.start({
      languageCode: sourceLang.speechCode,
      onResult: (text, isFinal) => {
        this._setPanelText(side, 'originalText', text);
        if (isFinal && text.trim()) {
          this._runTranslationAndSpeech(side, text.trim(), sourceLang, targetLang);
        }
      },
      onError: (err) => this._setError(err),
      onEnd: () => {
        if (this.state.status === 'listening') {
          this.state = { ...this.state, status: 'idle', activeSide: null };
          this._emit();
        }
      },
    });
  }

  stopTurn() {
    if (this.stt.stop) this.stt.stop();
  }

  /**
   * Typed-text fallback path, used when a side's language isn't supported by
   * the speech recognizer (e.g. Haitian Creole in most browsers today).
   * @param {Side} side
   * @param {string} text
   */
  submitText(side, text) {
    if (this.state.status !== 'idle' || !text.trim()) return;

    let sourceLang, targetLang;
    try {
      ({ sourceLang, targetLang } = this._langsForSide(side));
    } catch (err) {
      this._setError(err);
      return;
    }

    this.state = {
      ...this.state,
      status: 'translating',
      activeSide: side,
      error: null,
      [side === 'A' ? 'panelA' : 'panelB']: { originalText: text.trim(), translatedText: '' },
    };
    this._emit();

    this._runTranslationAndSpeech(side, text.trim(), sourceLang, targetLang);
  }

  /**
   * Re-plays the current translated text for a side without re-running
   * recognition/translation. No-ops while a turn is already in progress.
   * @param {Side} side
   */
  replay(side) {
    if (this.state.status !== 'idle') return;
    const panel = side === 'A' ? this.state.panelA : this.state.panelB;
    if (!panel.translatedText) return;

    const targetCode = side === 'A' ? this.config.languageB : this.config.languageA;
    if (!targetCode) return;
    const targetLang = getLanguage(targetCode);

    this.tts.speak({
      text: panel.translatedText,
      languageCode: targetLang.speechCode,
      rate: this.config.speechRate,
      voiceName: this.config.voiceByLanguage[targetLang.code],
    });
  }

  _runTranslationAndSpeech(side, text, sourceLang, targetLang) {
    this.state = { ...this.state, status: 'translating' };
    this._emit();

    this.translation
      .translate({ text, sourceLang: sourceLang.translateCode, targetLang: targetLang.translateCode })
      .then((translatedText) => {
        this._setPanelText(side, 'translatedText', translatedText);
        appendHistory({
          originalText: text,
          translatedText,
          sourceLang: sourceLang.code,
          targetLang: targetLang.code,
        });

        this.state = { ...this.state, status: 'speaking' };
        this._emit();

        this.tts.speak({
          text: translatedText,
          languageCode: targetLang.speechCode,
          rate: this.config.speechRate,
          voiceName: this.config.voiceByLanguage[targetLang.code],
          onEnd: () => {
            this.state = { ...this.state, status: 'idle', activeSide: null };
            this._emit();
          },
        });
      })
      .catch((err) => this._setError(err));
  }
}
