import { LANGUAGE_LIST } from '../lib/languages';

/**
 * Reused for both the initial "I speak / they speak" setup and the language
 * dropdown shown in each conversation panel and the settings page.
 */
export default function LanguageSelector({ label = '', value, onChange, excludeCode = null, id }) {
  const options = LANGUAGE_LIST.filter((lang) => lang.code !== excludeCode);

  return (
    <label htmlFor={id} className="flex flex-col gap-1">
      {label && <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{label}</span>}
      <select
        id={id}
        value={value || ''}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
      >
        <option value="" disabled>
          Select a language
        </option>
        {options.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.flag} {lang.name}
          </option>
        ))}
      </select>
    </label>
  );
}
