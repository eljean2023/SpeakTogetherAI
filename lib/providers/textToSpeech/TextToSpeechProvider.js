/**
 * @typedef {Object} SpeakOptions
 * @property {string} text
 * @property {string} languageCode - BCP-47 code to speak in
 * @property {number} [rate] - 0.5 - 2, defaults to 1
 * @property {string} [voiceName] - preferred voice name, if available
 * @property {() => void} [onEnd]
 */

/**
 * Base interface for text-to-speech providers. Concrete implementations are
 * selected in lib/providers/providerFactory.js — nothing else should
 * import a concrete provider directly.
 */
export class TextToSpeechProvider {
  isSupported() {
    throw new Error('TextToSpeechProvider.isSupported not implemented');
  }

  /**
   * @param {string} languageCode
   * @returns {Array<{ name: string, lang: string }>}
   */
  getVoices(languageCode) {
    throw new Error('TextToSpeechProvider.getVoices not implemented');
  }

  /**
   * @param {SpeakOptions} options
   */
  speak(options) {
    throw new Error('TextToSpeechProvider.speak not implemented');
  }

  cancel() {
    throw new Error('TextToSpeechProvider.cancel not implemented');
  }
}
