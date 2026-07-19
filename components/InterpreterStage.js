import { getLanguage } from '../lib/languages';
import TurnBubble from './TurnBubble';
import TypedTurnInput from './TypedTurnInput';

const STATUS_LABEL = {
  listening: '🎤 Listening…',
  processing: '⚙️ Processing…',
  translating: '🌎 Translating…',
  speaking: '🔊 Speaking…',
  idle: 'Paused',
  error: 'Having trouble listening — retrying…',
};

/**
 * The live conversation screen: one continuous session on a shared
 * microphone. There is no per-turn control here — status reflects what the
 * engine is doing on its own (listening / translating / speaking), and the
 * transcript fills in automatically as turns resolve. The only controls are
 * "End Conversation" and, for any language voice input doesn't support, an
 * always-visible typed fallback.
 */
export default function InterpreterStage({ state, languageA, languageB, onStop, onSubmitText, onReplay, canListen }) {
  const langADef = getLanguage(languageA);
  const langBDef = getLanguage(languageB);
  const busy = state.status === 'translating' || state.status === 'speaking';
  const waiting = state.status === 'listening' || state.status === 'processing';
  const fallbackLanguages = [languageA, languageB].filter((code) => !canListen(code));

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-4 px-4 py-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 shrink-0 rounded-full ${
              waiting ? 'animate-pulse bg-brand-500' : busy ? 'bg-amber-500' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          />
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {STATUS_LABEL[state.status] || 'Ready'}
            </p>
            {waiting && state.interimText && <p className="text-xs text-slate-400">“{state.interimText}”</p>}
          </div>
        </div>
        <button
          type="button"
          onClick={onStop}
          className="whitespace-nowrap text-sm font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
        >
          End Conversation
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto">
        {state.turns.length === 0 ? (
          <p className="mt-8 text-center text-sm text-slate-400">
            {langADef.flag} {langADef.name} ↔ {langBDef.flag} {langBDef.name} — say something and the interpreter
            will translate it out loud.
          </p>
        ) : (
          state.turns.map((turn) => {
            const sourceLang = getLanguage(turn.languageCode);
            const targetLang = turn.side === 'A' ? langBDef : langADef;
            return (
              <TurnBubble
                key={turn.id}
                turn={turn}
                sourceLang={sourceLang}
                targetLang={targetLang}
                align={turn.side === 'A' ? 'left' : 'right'}
                onReplay={() => onReplay(turn.id)}
              />
            );
          })
        )}
      </div>

      {fallbackLanguages.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-slate-200 pt-3 dark:border-slate-800">
          {fallbackLanguages.map((code) => {
            const languageDef = getLanguage(code);
            return (
              <div key={code} className="flex flex-col gap-1.5">
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  Voice input unavailable for {languageDef.name} in this browser. Type your message or use a
                  supported speech engine.
                </p>
                <TypedTurnInput languageDef={languageDef} disabled={busy} onSubmit={(text) => onSubmitText(code, text)} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
