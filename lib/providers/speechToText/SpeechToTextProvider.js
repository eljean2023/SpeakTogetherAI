/**
 * @typedef {Object} SpeechToTextStartOptions
 * @property {string} languageCode - BCP-47 code to recognize
 * @property {(text: string, isFinal: boolean) => void} onResult
 * @property {(error: Error) => void} onError
 * @property {() => void} onEnd
 */

/**
 * Base interface for speech-to-text providers. Concrete implementations are
 * selected in lib/providers/providerFactory.js — nothing else should
 * import a concrete provider directly.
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
