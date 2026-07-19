import { TextToSpeechProvider } from './TextToSpeechProvider';

function getSynth() {
  if (typeof window === 'undefined') return null;
  return window.speechSynthesis || null;
}

/**
 * Browser-backed implementation using the SpeechSynthesis API. If no voice
 * matches the requested language, speak() calls onEnd immediately instead of
 * throwing — text stays on screen, audio is just skipped. This keeps
 * languages with patchy voice support (e.g. Haitian Creole on many systems)
 * from breaking the conversation flow.
 */
export class WebTextToSpeechProvider extends TextToSpeechProvider {
  isSupported() {
    return !!getSynth();
  }

  getVoices(languageCode) {
    const synth = getSynth();
    if (!synth) return [];
    const prefix = languageCode.split('-')[0];
    return synth
      .getVoices()
      .filter((voice) => voice.lang === languageCode || voice.lang.startsWith(prefix))
      .map((voice) => ({ name: voice.name, lang: voice.lang }));
  }

  speak({ text, languageCode, rate = 1, voiceName, onEnd }) {
    const synth = getSynth();
    if (!synth) {
      if (onEnd) onEnd();
      return;
    }

    const matchingVoices = this.getVoices(languageCode);
    if (matchingVoices.length === 0) {
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = languageCode;
    utterance.rate = rate;

    const allVoices = synth.getVoices();
    const chosen =
      (voiceName && allVoices.find((voice) => voice.name === voiceName)) ||
      allVoices.find((voice) => voice.name === matchingVoices[0].name);
    if (chosen) utterance.voice = chosen;

    utterance.onend = () => {
      if (onEnd) onEnd();
    };
    utterance.onerror = () => {
      if (onEnd) onEnd();
    };

    synth.speak(utterance);
  }

  cancel() {
    const synth = getSynth();
    if (synth) synth.cancel();
  }
}
