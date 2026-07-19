/**
 * Central language registry. Every other module (providers, ConversationInterpreterEngine,
 * UI) looks languages up by code through this file instead of hardcoding
 * language-specific behavior, so adding a language later is a one-line addition
 * here and nothing else needs to change.
 *
 * @typedef {Object} LanguageDef
 * @property {string} code - internal language code, used as the registry key
 * @property {string} name - human readable display name
 * @property {string} flag - emoji flag shown in the UI
 * @property {string} speechCode - BCP-47 code used by SpeechRecognition/SpeechSynthesis
 * @property {string} translateCode - language code used by the translation provider
 * @property {string|null} ttsFallback - registry code of a language to speak
 *   with instead when no voice is installed for this one (e.g. browsers
 *   almost never ship a Haitian Creole voice, but Creole is French-lexified
 *   enough that a French voice is a better approximation than silence).
 */

/** @type {Record<string, LanguageDef>} */
export const LANGUAGES = {
  en: {
    code: 'en',
    name: 'English',
    flag: '🇺🇸',
    speechCode: 'en-US',
    translateCode: 'en',
    ttsFallback: null,
  },
  es: {
    code: 'es',
    name: 'Spanish',
    flag: '🇪🇸',
    speechCode: 'es-ES',
    translateCode: 'es',
    ttsFallback: null,
  },
  fr: {
    code: 'fr',
    name: 'French',
    flag: '🇫🇷',
    speechCode: 'fr-FR',
    translateCode: 'fr',
    ttsFallback: null,
  },
  ht: {
    code: 'ht',
    name: 'Haitian Creole',
    flag: '🇭🇹',
    speechCode: 'ht-HT',
    translateCode: 'ht',
    ttsFallback: 'fr',
  },
};

export const LANGUAGE_LIST = Object.values(LANGUAGES);

/**
 * @param {string} code
 * @returns {LanguageDef}
 */
export function getLanguage(code) {
  const lang = LANGUAGES[code];
  if (!lang) {
    throw new Error(`Unknown language code: ${code}`);
  }
  return lang;
}
