import { useState } from 'react';

/**
 * Always-visible typed fallback for a language the speech recognizer can't
 * listen for (e.g. Haitian Creole in most browsers today). Unlike a mic
 * button, this isn't a control someone "activates" for their turn — it's
 * just always there for that language, alongside automatic listening for
 * the other one.
 */
export default function TypedTurnInput({ languageDef, onSubmit, disabled }) {
  const [text, setText] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (!text.trim()) return;
    onSubmit(text.trim());
    setText('');
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full gap-2">
      <input
        type="text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        disabled={disabled}
        placeholder={`Type in ${languageDef.flag} ${languageDef.name} — voice isn't supported for this language`}
        className="flex-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Send
      </button>
    </form>
  );
}
