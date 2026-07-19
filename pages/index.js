import { useState } from 'react';
import Layout from '../components/Layout';
import ConversationSetup from '../components/ConversationSetup';
import InterpreterStage from '../components/InterpreterStage';
import { useSettings } from '../hooks/useSettings';
import { useConversationInterpreter } from '../hooks/useConversationInterpreter';

export default function ConversationPage() {
  const { settings, updateSettings } = useSettings();
  const [hasStarted, setHasStarted] = useState(false);

  const { state, start, stop, submitText, canListen, replay } = useConversationInterpreter({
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
          onStart={() => {
            setHasStarted(true);
            start();
          }}
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <InterpreterStage
        state={state}
        languageA={settings.languageA}
        languageB={settings.languageB}
        onStop={() => {
          stop();
          setHasStarted(false);
        }}
        onSubmitText={submitText}
        onReplay={replay}
        canListen={canListen}
      />
    </Layout>
  );
}
