import { useEffect, useRef, useSyncExternalStore } from 'react';
import { ConversationEngine } from '../lib/conversation/ConversationEngine';
import {
  getSpeechToTextProvider,
  getTranslationProvider,
  getTextToSpeechProvider,
} from '../lib/providers/providerFactory';

/**
 * Wraps a single ConversationEngine instance in React state. The engine
 * itself is framework-agnostic (see lib/conversation/ConversationEngine.js);
 * this hook just keeps its config synced with settings and re-renders on
 * every engine state change.
 *
 * @param {{ languageA: string|null, languageB: string|null, speechRate: number, voiceByLanguage: Record<string,string> }} config
 */
export function useConversationEngine(config) {
  const engineRef = useRef(null);
  if (!engineRef.current) {
    engineRef.current = new ConversationEngine({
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

  const state = useSyncExternalStore(
    (listener) => engine.subscribe(listener),
    () => engine.getState(),
    () => engine.getState()
  );

  return {
    state,
    startTurn: (side) => engine.startTurn(side),
    stopTurn: () => engine.stopTurn(),
    submitText: (side, text) => engine.submitText(side, text),
    canListen: (side) => engine.canListen(side),
    replay: (side) => engine.replay(side),
  };
}
