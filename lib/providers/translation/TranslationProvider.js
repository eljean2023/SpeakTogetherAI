/**
 * @typedef {Object} TranslateOptions
 * @property {string} text
 * @property {string} sourceLang - translateCode from the language registry
 * @property {string} targetLang - translateCode from the language registry
 */

/**
 * Base interface for translation providers. Concrete implementations are
 * selected in lib/providers/providerFactory.js — nothing else should
 * import a concrete provider directly.
 */
export class TranslationProvider {
  /**
   * @param {TranslateOptions} options
   * @returns {Promise<string>}
   */
  async translate(options) {
    throw new Error('TranslationProvider.translate not implemented');
  }
}
