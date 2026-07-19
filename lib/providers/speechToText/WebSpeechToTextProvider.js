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
 */
export class WebSpeechToTextProvider extends SpeechToTextProvider {
  constructor() {
    super();
    /** @type {any} */
    this._recognition = null;
  }

  isSupported(languageCode) {
    if (!getRecognitionCtor()) return false;
    if (UNSUPPORTED_RECOGNITION_LANGUAGES.has(languageCode)) return false;
    return true;
  }

  start({ languageCode, onResult, onError, onEnd }) {
    const Recognition = getRecognitionCtor();
    if (!Recognition) {
      onError(new Error('Speech recognition is not supported in this browser.'));
      return;
    }

    const recognition = new Recognition();
    recognition.lang = languageCode;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let transcript = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        transcript += result[0].transcript;
        if (result.isFinal) isFinal = true;
      }
      onResult(transcript, isFinal);
    };

    recognition.onerror = (event) => {
      onError(new Error(event.error || 'Speech recognition error'));
    };

    recognition.onend = () => {
      onEnd();
    };

    this._recognition = recognition;
    recognition.start();
  }

  stop() {
    if (this._recognition) {
      this._recognition.stop();
      this._recognition = null;
    }
  }
}
