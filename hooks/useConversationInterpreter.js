import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ConversationInterpreterEngine } from '../lib/conversation/ConversationInterpreterEngine';
import {
  getSpeechToTextProvider,
  getTranslationProvider,
  getTextToSpeechProvider,
} from '../lib/providers/providerFactory';

/**
 * Wraps a single ConversationInterpreterEngine instance in React state. The
 * engine itself is framework-agnostic (see
 * lib/conversation/ConversationInterpreterEngine.js); this hook just keeps
 * its config synced with settings and re-renders on every engine state
 * change.
 *
 * @param {{ languageA: string|null, languageB: string|null, speechRate: number, voiceByLanguage: Record<string,string> }} config
 */
export function useConversationInterpreter(config) {
  const engineRef = useRef(null);
  if (!engineRef.current) {
    engineRef.current = new ConversationInterpreterEngine({
      sttProvider: getSpeechToTextProvider(),
      translationProvider: getTranslationProvider(),
      ttsProvider: getTextToSpeechProvider(),
    });
  }
  const engine = engineRef.current;

  useEffect(() => {
    engine.updateConfig(config);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, config.languageA, config.languageB, config.speechRate, config.voiceByLanguage]);

  useEffect(() => () => engine.stop(), [engine]);

  const state = useSyncExternalStore(
    (listener) => engine.subscribe(listener),
    () => engine.getState(),
    () => engine.getState()
  );

  return {
    state,
    start: () => engine.start(),
    stop: () => engine.stop(),
    submitText: (languageCode, text) => engine.submitText(languageCode, text),
    canListen: (languageCode) => engine.canListen(languageCode),
    replay: (turnId) => engine.replay(turnId),
  };
}
