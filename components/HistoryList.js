import HistoryItem from './HistoryItem';

export default function HistoryList({ entries, onReplay, onClear }) {
  if (entries.length === 0) {
    return (
      <p className="mt-8 text-center text-slate-500 dark:text-slate-400">
        No conversations yet. Start one from the Conversation tab.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onClear}
          className="text-sm font-medium text-red-500 hover:text-red-600"
        >
          Clear history
        </button>
      </div>
      <ul className="flex flex-col gap-3">
        {entries.map((entry) => (
          <HistoryItem key={entry.id} entry={entry} onReplay={onReplay} />
        ))}
      </ul>
    </div>
  );
}
