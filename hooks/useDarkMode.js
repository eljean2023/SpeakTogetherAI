import { useCallback, useEffect, useState } from 'react';
import { getSettings, saveSettings } from '../lib/storage/settingsStorage';

/**
 * Reads/writes dark mode through settingsStorage and reflects it onto
 * <html class="dark"> for Tailwind's `dark:` variant.
 * @returns {[boolean, () => void]}
 */
export function useDarkMode() {
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    setDarkMode(getSettings().darkMode);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const toggle = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      saveSettings({ darkMode: next });
      return next;
    });
  }, []);

  return [darkMode, toggle];
}
