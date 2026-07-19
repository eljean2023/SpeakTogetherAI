import { useEffect, useState } from 'react';
import { getLanguage } from '../lib/languages';
import { getTextToSpeechProvider } from '../lib/providers/providerFactory';
import LanguageSelector from './LanguageSelector';

function VoicePicker({ languageCode, voiceName, onChange }) {
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    if (!languageCode) return undefined;
    const tts = getTextToSpeechProvider();

    function refresh() {
      setVoices(tts.getVoices(getLanguage(languageCode).speechCode));
    }

    refresh();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.addEventListener('voiceschanged', refresh);
      return () => window.speechSynthesis.removeEventListener('voiceschanged', refresh);
    }
    return undefined;
  }, [languageCode]);

  if (!languageCode) return null;
  const lang = getLanguage(languageCode);

  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
        Voice for {lang.flag} {lang.name}
      </span>
      <select
        value={voiceName || ''}
        onChange={(event) => onChange(languageCode, event.target.value)}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        <option value="">System default</option>
        {voices.map((voice) => (
          <option key={voice.name} value={voice.name}>
            {voice.name} ({voice.lang})
          </option>
        ))}
      </select>
      {voices.length === 0 && (
        <span className="text-xs text-amber-600 dark:text-amber-400">
          No voice found for this language on your device — audio playback will be skipped.
        </span>
      )}
    </label>
  );
}

export default function SettingsForm({ settings, onUpdate, darkMode, onToggleDarkMode }) {
  function setVoice(languageCode, voiceName) {
    onUpdate({ voiceByLanguage: { ...settings.voiceByLanguage, [languageCode]: voiceName } });
  }

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-6 px-4 py-8">
      <h1 className="text-2xl font-bold">Settings</h1>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Languages</h2>
        <LanguageSelector
          id="settings-language-a"
          label="I speak"
          value={settings.languageA}
          onChange={(code) => onUpdate({ languageA: code })}
          excludeCode={settings.languageB}
        />
        <LanguageSelector
          id="settings-language-b"
          label="The other person speaks"
          value={settings.languageB}
          onChange={(code) => onUpdate({ languageB: code })}
          excludeCode={settings.languageA}
        />
      </section>

      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Speech</h2>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">
            Speech speed ({settings.speechRate.toFixed(2)}x)
          </span>
          <input
            type="range"
            min="0.5"
            max="2"
            step="0.05"
            value={settings.speechRate}
            onChange={(event) => onUpdate({ speechRate: Number(event.target.value) })}
          />
        </label>

        <VoicePicker
          languageCode={settings.languageA}
          voiceName={settings.voiceByLanguage[settings.languageA]}
          onChange={setVoice}
        />
        <VoicePicker
          languageCode={settings.languageB}
          voiceName={settings.voiceByLanguage[settings.languageB]}
          onChange={setVoice}
        />
      </section>

      <section className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Appearance</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">Dark mode</p>
        </div>
        <button
          type="button"
          onClick={onToggleDarkMode}
          role="switch"
          aria-checked={darkMode}
          className={`relative h-7 w-12 rounded-full transition-colors ${
            darkMode ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-700'
          }`}
        >
          <span
            className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
              darkMode ? 'translate-x-5' : 'translate-x-0.5'
            }`}
          />
        </button>
      </section>
    </div>
  );
}
