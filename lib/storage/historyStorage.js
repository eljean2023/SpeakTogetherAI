const STORAGE_KEY = 'speaktogether:history';
const MAX_ENTRIES = 200;

/**
 * @typedef {Object} HistoryEntry
 * @property {string} id
 * @property {string} originalText
 * @property {string} translatedText
 * @property {string} sourceLang - language code (registry key)
 * @property {string} targetLang - language code (registry key)
 * @property {number} timestamp - epoch ms
 */

function isBrowser() {
  return typeof window !== 'undefined';
}

/** @returns {HistoryEntry[]} */
export function getHistory() {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/**
 * @param {Omit<HistoryEntry, 'id' | 'timestamp'>} entry
 * @returns {HistoryEntry[]} the updated history list
 */
export function appendHistory(entry) {
  if (!isBrowser()) return [];
  const existing = getHistory();
  const newEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
  };
  const updated = [newEntry, ...existing].slice(0, MAX_ENTRIES);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

/** @returns {HistoryEntry[]} */
export function clearHistory() {
  if (!isBrowser()) return [];
  window.localStorage.removeItem(STORAGE_KEY);
  return [];
}
