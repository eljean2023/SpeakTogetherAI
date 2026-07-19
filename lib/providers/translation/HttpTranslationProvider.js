import { TranslationProvider } from './TranslationProvider';

/**
 * Client-side translation provider. It never talks to a third-party
 * translation service directly — it always calls our own /api/translate
 * route, so the actual translation vendor can be swapped server-side
 * (see lib/providers/server/translation) without any client changes.
 */
export class HttpTranslationProvider extends TranslationProvider {
  async translate({ text, sourceLang, targetLang }) {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, sourceLang, targetLang }),
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || `Translation request failed (${response.status})`);
    }

    const data = await response.json();
    return data.translatedText;
  }
}
