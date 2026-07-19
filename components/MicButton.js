export default function MicButton({ listening, disabled, onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={listening}
      aria-label={label}
      className={`flex h-16 w-16 items-center justify-center rounded-full text-2xl shadow-md transition-all
        disabled:cursor-not-allowed disabled:opacity-40
        ${
          listening
            ? 'animate-pulse bg-red-500 text-white'
            : 'bg-brand-600 text-white hover:bg-brand-700'
        }`}
    >
      <span aria-hidden="true">{listening ? '⏹️' : '🎤'}</span>
    </button>
  );
}
