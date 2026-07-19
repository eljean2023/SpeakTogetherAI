import SpeakerButton from './SpeakerButton';

/**
 * One resolved turn in the interpreter transcript: what was said, what it
 * was translated to, and a way to replay the translated audio. Bubbles align
 * left/right by speaker side so the two languages read like a chat between
 * two people rather than a single translated stream.
 */
export default function TurnBubble({ turn, sourceLang, targetLang, align, onReplay }) {
  const isRight = align === 'right';
  const speakerLabel = `Person ${turn.side}`;

  return (
    <div className={`flex ${isRight ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl border p-3 shadow-sm ${
          isRight
            ? 'border-brand-100 bg-brand-50 dark:border-brand-900 dark:bg-brand-950'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
        }`}
      >
        <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
          {speakerLabel} {sourceLang.flag}
        </p>

        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
          Original ({sourceLang.name})
        </p>
        <p className="text-slate-900 dark:text-slate-100">{turn.originalText}</p>

        <div className="mt-2 flex items-start justify-between gap-2 border-t border-slate-200/70 pt-2 dark:border-slate-700/70">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-brand-400">
              Translation ({targetLang.name})
            </p>
            <p className="text-brand-900 dark:text-brand-100">{turn.translatedText}</p>
          </div>
          <SpeakerButton onClick={onReplay} />
        </div>
      </div>
    </div>
  );
}
