import { useState } from 'react';
import { getLanguage } from '../lib/languages';
import LanguageSelector from './LanguageSelector';
import MicButton from './MicButton';
import SpeakerButton from './SpeakerButton';

const STATUS_LABEL = {
  listening: 'Listening…',
  translating: 'Translating…',
  speaking: 'Speaking…',
  error: 'Something went wrong',
};

export default function ConversationPanel({
  side,
  myLanguage,
  otherLanguage,
  onChangeMyLanguage,
  panelState,
  status,
  isActive,
  isBusy,
  canListen,
  onMicClick,
  onSubmitText,
  onReplay,
  error,
}) {
  const [draftText, setDraftText] = useState('');
  const otherLangDef = otherLanguage ? getLanguage(otherLanguage) : null;
  const statusLabel = isActive ? STATUS_LABEL[status] : null;

  function handleSubmitDraft(event) {
    event.preventDefault();
    if (!draftText.trim()) return;
    onSubmitText(draftText);
    setDraftText('');
  }

  return (
    <section className="flex flex-1 flex-col gap-4 p-4 md:p-6">
      <div className="flex items-center justify-between gap-3">
        <LanguageSelector
          id={`language-${side}`}
          value={myLanguage}
          onChange={onChangeMyLanguage}
          excludeCode={otherLanguage}
        />
        {otherLangDef && (
          <span className="whitespace-nowrap text-sm text-slate-400 dark:text-slate-500">
            → {otherLangDef.flag} {otherLangDef.name}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <div className="min-h-[4.5rem] rounded-xl border border-slate-200 bg-white p-3 text-slate-900 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">Original</p>
          <p className="min-h-[1.5rem]">{panelState.originalText || '—'}</p>
        </div>

        <div className="flex min-h-[4.5rem] items-start justify-between gap-2 rounded-xl border border-brand-100 bg-brand-50 p-3 text-brand-900 shadow-sm dark:border-brand-900 dark:bg-brand-950 dark:text-brand-100">
          <div>
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-brand-400">Translated</p>
            <p className="min-h-[1.5rem]">{panelState.translatedText || '—'}</p>
          </div>
          <SpeakerButton disabled={!panelState.translatedText || isBusy} onClick={onReplay} />
        </div>
      </div>

      <div className="flex flex-col items-center gap-2">
        {statusLabel && (
          <p className="text-sm font-medium text-brand-600 dark:text-brand-300">{statusLabel}</p>
        )}
        {isActive && status === 'error' && error && (
          <p className="text-sm text-red-500">{error}</p>
        )}

        {canListen ? (
          <MicButton
            listening={isActive && status === 'listening'}
            disabled={isBusy && !(isActive && status === 'listening')}
            onClick={onMicClick}
            label={isActive && status === 'listening' ? 'Stop listening' : 'Start speaking'}
          />
        ) : (
          <form onSubmit={handleSubmitDraft} className="flex w-full max-w-sm gap-2">
            <input
              type="text"
              value={draftText}
              onChange={(event) => setDraftText(event.target.value)}
              disabled={isBusy}
              placeholder="Voice input not supported — type instead"
              className="flex-1 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              disabled={isBusy || !draftText.trim()}
              className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
