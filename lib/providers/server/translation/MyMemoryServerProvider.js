/**
 * Server-side translation provider backed by the free MyMemory HTTP API.
 * Only used from pages/api/translate.js — the browser never calls MyMemory
 * directly. Swapping to a paid provider (e.g. Google Cloud Translation)
 * later means adding a sibling class here and changing the one factory
 * call in pages/api/translate.js.
 */
export class MyMemoryServerProvider {
  /**
   * @param {{ text: string, sourceLang: string, targetLang: string }} options
   * @returns {Promise<string>}
   */
  async translate({ text, sourceLang, targetLang }) {
    const langPair = `${sourceLang}|${targetLang}`;
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      text
    )}&langpair=${encodeURIComponent(langPair)}`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`MyMemory request failed (${response.status})`);
    }

    const data = await response.json();
    const translated = data && data.responseData && data.responseData.translatedText;

    if (!translated) {
      throw new Error('MyMemory returned no translation');
    }

    return translated;
  }
}
