import { MyMemoryServerProvider } from '../../lib/providers/server/translation/MyMemoryServerProvider';

/**
 * Single place where the server-side translation vendor is chosen. Swapping
 * MyMemory for a paid provider later means adding a sibling class next to
 * MyMemoryServerProvider and changing this one line.
 */
function getServerTranslationProvider() {
  return new MyMemoryServerProvider();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text, sourceLang, targetLang } = req.body || {};
  if (!text || !sourceLang || !targetLang) {
    return res.status(400).json({ error: 'text, sourceLang and targetLang are required' });
  }

  try {
    const provider = getServerTranslationProvider();
    const translatedText = await provider.translate({ text, sourceLang, targetLang });
    return res.status(200).json({ translatedText });
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Translation failed' });
  }
}
