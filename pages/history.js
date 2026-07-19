import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import HistoryList from '../components/HistoryList';
import { clearHistory, getHistory } from '../lib/storage/historyStorage';
import { getLanguage } from '../lib/languages';
import { getTextToSpeechProvider } from '../lib/providers/providerFactory';

export default function HistoryPage() {
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    setEntries(getHistory());
  }, []);

  function handleReplay(entry) {
    const tts = getTextToSpeechProvider();
    const targetLang = getLanguage(entry.targetLang);
    tts.speak({ text: entry.translatedText, languageCode: targetLang.speechCode });
  }

  function handleClear() {
    setEntries(clearHistory());
  }

  return (
    <Layout title="History — SpeakTogether AI">
      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="mb-6 text-2xl font-bold">History</h1>
        <HistoryList entries={entries} onReplay={handleReplay} onClear={handleClear} />
      </div>
    </Layout>
  );
}
