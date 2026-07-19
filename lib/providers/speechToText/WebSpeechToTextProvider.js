import { SpeechToTextProvider } from './SpeechToTextProvider';

/**
 * Languages that browsers do not reliably (or at all) support for speech
 * recognition, even when the Web Speech API itself is present. Callers should
 * treat isSupported() === false as "show a typed-text fallback instead".
 */
const UNSUPPORTED_RECOGNITION_LANGUAGES = new Set(['ht-HT']);

function getRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window['SpeechRecognition'] || window['webkitSpeechRecognition'] || null;
}

/**
 * Browser-backed implementation using the Web Speech API
 * (SpeechRecognition / webkitSpeechRecognition).
 *
 * Language/speaker detection strategy (MVP): the Web Speech API can only
 * recognize a single language per session and gives no trustworthy
 * cross-language confidence score, so when start() is given two candidates
 * this races one recognizer per candidate language on the shared microphone
 * and reports whichever one returns real text first. This is an
 * approximation, not real language identification — it's isolated entirely
 * behind the SpeechToTextProvider contract so a future provider (Whisper,
 * OpenAI Realtime API, a dedicated language-ID model) can replace it with
 * true detection without the engine or UI changing.
 */
export class WebSpeechToTextProvider extends SpeechToTextProvider {
  constructor() {
    super();
    /** @type {any[]} */
    this._recognitions = [];
  }

  isSupported(languageCode) {
    if (!getRecognitionCtor()) return false;
    if (UNSUPPORTED_RECOGNITION_LANGUAGES.has(languageCode)) return false;
    return true;
  }

  _createRecognition(languageCode) {
    const Recognition = getRecognitionCtor();
    const recognition = new Recognition();
    recognition.lang = languageCode;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    return recognition;
  }

  /**
   * @param {import('./SpeechToTextProvider').SpeechToTextStartOptions} options
   */
  start({ candidates, onResult, onError, onEnd }) {
    this.stop();

    if (!getRecognitionCtor()) {
      onError(new Error('Speech recognition is not supported in this browser.'));
      return;
    }

    const supported = candidates.filter((candidate) => this.isSupported(candidate.languageCode));
    if (supported.length === 0) {
      onError(new Error('Speech recognition is not supported for the selected languages.'));
      return;
    }

    if (supported.length === 1) {
      this._startSingle(supported[0], onResult, onError, onEnd);
      return;
    }

    this._startRace(supported, onResult, onError, onEnd);
  }

  _startSingle(candidate, onResult, onError, onEnd) {
    const recognition = this._createRecognition(candidate.languageCode);
    let resolved = false;

    recognition.onresult = (event) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        transcript += result[0].transcript;
        if (result.isFinal) isFinal = true;
      }
      if (isFinal && !transcript.trim()) return;
      onResult(transcript, isFinal, candidate.id);
    };

    recognition.onerror = (event) => {
      // 'no-speech'/'aborted' are expected in continuous use (e.g. a pause
      // between turns) — treat them like silence and let onend loop back to
      // listening instead of surfacing them as errors.
      if (event.error === 'no-speech' || event.error === 'aborted') return;
      resolved = true;
      onError(new Error(event.error || 'Speech recognition error'));
    };

    recognition.onend = () => {
      if (resolved) return;
      onEnd();
    };

    this._recognitions = [recognition];
    recognition.start();
  }

  /**
   * Starts one recognizer per candidate language and reports whichever one
   * first produces a real (non-empty) final transcript. The other candidate
   * is aborted as soon as a winner is found. If both candidates end without
   * any result (e.g. silence), onEnd() fires with nothing having matched, so
   * the caller can just go back to listening.
   */
  _startRace(candidates, onResult, onError, onEnd) {
    let settled = false;
    let endedCount = 0;
    const total = candidates.length;

    const checkAllDone = () => {
      if (settled) return;
      if (endedCount >= total) {
        onEnd();
      }
    };

    const recognitions = candidates.map((candidate) => {
      const recognition = this._createRecognition(candidate.languageCode);

      recognition.onresult = (event) => {
        if (settled) return;
        let transcript = '';
        let isFinal = false;
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          transcript += result[0].transcript;
          if (result.isFinal) isFinal = true;
        }

        if (!isFinal) {
          onResult(transcript, false, candidate.id);
          return;
        }
        if (!transcript.trim()) return;

        settled = true;
        recognitions.forEach((other) => {
          if (other !== recognition) {
            try {
              other.abort();
            } catch {
              // ignore — losing candidate may already be stopped
            }
          }
        });
        onResult(transcript, true, candidate.id);
        onEnd();
      };

      recognition.onerror = () => {
        // Errors here (e.g. 'no-speech', 'aborted') are expected for the
        // losing candidate — resolution is driven by onend/checkAllDone.
      };

      recognition.onend = () => {
        endedCount += 1;
        checkAllDone();
      };

      return recognition;
    });

    this._recognitions = recognitions;
    recognitions.forEach((recognition) => {
      try {
        recognition.start();
      } catch {
        endedCount += 1;
      }
    });
    checkAllDone();
  }

  stop() {
    const recognitions = this._recognitions;
    this._recognitions = [];
    recognitions.forEach((recognition) => {
      try {
        recognition.abort();
      } catch {
        // ignore — already stopped
      }
    });
  }
}
