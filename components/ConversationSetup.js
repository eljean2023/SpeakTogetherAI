import LanguageSelector from './LanguageSelector';

export default function ConversationSetup({ languageA, languageB, onChangeLanguageA, onChangeLanguageB, onStart }) {
  const canStart = Boolean(languageA && languageB && languageA !== languageB);

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-8 px-4 py-12 text-center">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">SpeakTogether AI</h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Speak your language. Understand everyone.
        </p>
      </div>

      <div className="w-full space-y-5 rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <LanguageSelector
          id="language-a"
          label="I speak"
          value={languageA}
          onChange={onChangeLanguageA}
          excludeCode={languageB}
        />
        <LanguageSelector
          id="language-b"
          label="The other person speaks"
          value={languageB}
          onChange={onChangeLanguageB}
          excludeCode={languageA}
        />
      </div>

      <button
        type="button"
        onClick={onStart}
        disabled={!canStart}
        className="flex items-center gap-2 rounded-full bg-brand-600 px-8 py-3 text-lg font-semibold text-white shadow-md transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <span aria-hidden="true">🎤</span>
        Start Conversation
      </button>

      {languageA && languageB && languageA === languageB && (
        <p className="text-sm text-amber-600 dark:text-amber-400">Pick two different languages to start.</p>
      )}
    </div>
  );
}
