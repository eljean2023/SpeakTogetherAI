import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, getSettings, saveSettings } from '../lib/storage/settingsStorage';

/**
 * Single source of truth for persisted app settings (languages, speech rate,
 * voice choices, dark mode), backed by lib/storage/settingsStorage. Used by
 * both the conversation setup screen and the settings page.
 *
 * Starts from DEFAULT_SETTINGS (matching what the server renders) and syncs
 * in the real persisted values after mount, so there's no SSR/client
 * hydration mismatch and no need to gate rendering on a "loaded" flag.
 */
export function useSettings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    saveSettings(patch);
  }, []);

  return { settings, updateSettings };
}
