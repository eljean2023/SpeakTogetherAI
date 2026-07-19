export default function SpeakerButton({ disabled = false, onClick, label = 'Play translated audio' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="rounded-full p-2 text-xl text-slate-500 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-400 dark:hover:bg-slate-800"
    >
      <span aria-hidden="true">🔊</span>
    </button>
  );
}
