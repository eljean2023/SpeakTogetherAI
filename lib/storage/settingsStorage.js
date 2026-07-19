export const SETTINGS_STORAGE_KEY = 'speaktogether:settings';
const STORAGE_KEY = SETTINGS_STORAGE_KEY;

/**
 * @typedef {Object} Settings
 * @property {string|null} languageA - language code (registry key)
 * @property {string|null} languageB - language code (registry key)
 * @property {number} speechRate - 0.5 - 2
 * @property {Record<string, string>} voiceByLanguage - languageCode -> voice name
 * @property {boolean} darkMode
 */

/** @type {Settings} */
export const DEFAULT_SETTINGS = {
  languageA: null,
  languageB: null,
  speechRate: 1,
  voiceByLanguage: {},
  darkMode: false,
};

function isBrowser() {
  return typeof window !== 'undefined';
}

/** @returns {Settings} */
export function getSettings() {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/**
 * @param {Partial<Settings>} patch
 * @returns {Settings}
 */
export function saveSettings(patch) {
  if (!isBrowser()) return DEFAULT_SETTINGS;
  const updated = { ...getSettings(), ...patch };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}
