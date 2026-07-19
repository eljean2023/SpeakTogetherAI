/**
 * @typedef {Object} SpeechCandidate
 * @property {string} id - caller-defined identifier for this candidate (the
 *   engine uses the registry language code, e.g. 'en'/'es') echoed back by
 *   onResult so the caller knows which candidate matched.
 * @property {string} languageCode - BCP-47 code to recognize this candidate as
 *
 * @typedef {Object} SpeechToTextStartOptions
 * @property {SpeechCandidate[]} candidates - languages that might be spoken.
 *   With two supported candidates, implementations may listen for both at
 *   once and report back whichever one is actually detected; with one
 *   candidate it's a plain single-language listen.
 * @property {(text: string, isFinal: boolean, id: string) => void} onResult
 * @property {(error: Error) => void} onError
 * @property {() => void} onEnd - fires once the turn is fully resolved
 *   (after a final onResult, or after silence/no-speech with none)
 * @property {(id: string) => void} [onSpeechEnd] - optional hint that the
 *   provider believes the speaker just stopped talking and is finalizing
 *   recognition (before the final onResult arrives). Callers can use this to
 *   show a brief "processing" state between "listening" and having a result.
 */

/**
 * Base interface for speech-to-text providers. Concrete implementations are
 * selected in lib/providers/providerFactory.js — nothing else should
 * import a concrete provider directly.
 *
 * The candidate-list shape in start() is the seam that keeps language/speaker
 * detection swappable: the current WebSpeechToTextProvider approximates it by
 * racing one browser recognizer per candidate, but a future provider backed
 * by Whisper, the OpenAI Realtime API, or a dedicated language-ID model can
 * implement the same contract (single audio stream in, matched candidate id +
 * transcript out) without any change to the engine or UI.
 */
export class SpeechToTextProvider {
  /**
   * @param {string} languageCode
   * @returns {boolean}
   */
  isSupported(languageCode) {
    throw new Error('SpeechToTextProvider.isSupported not implemented');
  }

  /**
   * @param {SpeechToTextStartOptions} options
   */
  start(options) {
    throw new Error('SpeechToTextProvider.start not implemented');
  }

  stop() {
    throw new Error('SpeechToTextProvider.stop not implemented');
  }
}
