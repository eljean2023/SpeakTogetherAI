import Layout from '../components/Layout';
import SettingsForm from '../components/SettingsForm';
import { useSettings } from '../hooks/useSettings';
import { useDarkMode } from '../hooks/useDarkMode';

export default function SettingsPage() {
  const { settings, updateSettings } = useSettings();
  const [darkMode, toggleDarkMode] = useDarkMode();

  return (
    <Layout title="Settings — SpeakTogether AI">
      <SettingsForm
        settings={settings}
        onUpdate={updateSettings}
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
      />
    </Layout>
  );
}
