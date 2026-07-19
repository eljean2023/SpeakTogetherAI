import { useState } from 'react';
import Layout from '../components/Layout';
import ConversationSetup from '../components/ConversationSetup';
import ConversationPanel from '../components/ConversationPanel';
import { useSettings } from '../hooks/useSettings';
import { useConversationEngine } from '../hooks/useConversationEngine';

export default function ConversationPage() {
  const { settings, updateSettings } = useSettings();
  const [hasStarted, setHasStarted] = useState(false);

  const { state, startTurn, stopTurn, submitText, canListen, replay } = useConversationEngine({
    languageA: settings.languageA,
    languageB: settings.languageB,
    speechRate: settings.speechRate,
    voiceByLanguage: settings.voiceByLanguage,
  });

  if (!hasStarted) {
    return (
      <Layout>
        <ConversationSetup
          languageA={settings.languageA}
          languageB={settings.languageB}
          onChangeLanguageA={(code) => updateSettings({ languageA: code })}
          onChangeLanguageB={(code) => updateSettings({ languageB: code })}
          onStart={() => setHasStarted(true)}
        />
      </Layout>
    );
  }

  function handleMicClick(side) {
    const isActive = state.activeSide === side;
    if (isActive && state.status === 'listening') {
      stopTurn();
    } else if (state.status === 'idle') {
      startTurn(side);
    }
  }

  return (
    <Layout>
      <div className="flex items-center justify-center border-b border-slate-200 py-2 dark:border-slate-800">
        <button
          type="button"
          onClick={() => setHasStarted(false)}
          className="text-sm font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
        >
          ← Change languages
        </button>
      </div>

      <div className="flex flex-1 flex-col divide-y divide-slate-200 md:flex-row md:divide-x md:divide-y-0 dark:divide-slate-800">
        <ConversationPanel
          side="A"
          myLanguage={settings.languageA}
          otherLanguage={settings.languageB}
          onChangeMyLanguage={(code) => updateSettings({ languageA: code })}
          panelState={state.panelA}
          status={state.status}
          isActive={state.activeSide === 'A'}
          isBusy={state.status !== 'idle'}
          canListen={canListen('A')}
          onMicClick={() => handleMicClick('A')}
          onSubmitText={(text) => submitText('A', text)}
          onReplay={() => replay('A')}
          error={state.error}
        />
        <ConversationPanel
          side="B"
          myLanguage={settings.languageB}
          otherLanguage={settings.languageA}
          onChangeMyLanguage={(code) => updateSettings({ languageB: code })}
          panelState={state.panelB}
          status={state.status}
          isActive={state.activeSide === 'B'}
          isBusy={state.status !== 'idle'}
          canListen={canListen('B')}
          onMicClick={() => handleMicClick('B')}
          onSubmitText={(text) => submitText('B', text)}
          onReplay={() => replay('B')}
          error={state.error}
        />
      </div>
    </Layout>
  );
}
