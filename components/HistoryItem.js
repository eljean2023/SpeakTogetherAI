import { getLanguage } from '../lib/languages';
import SpeakerButton from './SpeakerButton';

function formatTimestamp(timestamp) {
  return new Date(timestamp).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function HistoryItem({ entry, onReplay }) {
  const sourceLang = getLanguage(entry.sourceLang);
  const targetLang = getLanguage(entry.targetLang);

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>
          {sourceLang.flag} {sourceLang.name} → {targetLang.flag} {targetLang.name}
        </span>
        <span>{formatTimestamp(entry.timestamp)}</span>
      </div>
      <p className="text-slate-900 dark:text-slate-100">{entry.originalText}</p>
      <div className="flex items-center justify-between gap-2">
        <p className="text-brand-700 dark:text-brand-300">{entry.translatedText}</p>
        <SpeakerButton onClick={() => onReplay(entry)} />
      </div>
    </li>
  );
}
