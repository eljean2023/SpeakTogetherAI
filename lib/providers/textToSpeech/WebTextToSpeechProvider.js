import { TextToSpeechProvider } from './TextToSpeechProvider';

function getSynth() {
  if (typeof window === 'undefined') return null;
  return window.speechSynthesis || null;
}

/**
 * Name patterns that correlate with a more natural-sounding voice across
 * major browsers/OSes: Edge's cloud "Online (Natural)"/"Neural" voices,
 * Chrome's cloud "Google ..." voices, macOS/iOS "Enhanced"/"Premium" voices,
 * and generic "Wavenet" style cloud voices. Matched case-insensitively
 * against voice.name, highest match wins.
 */
const QUALITY_PATTERNS = [
  { pattern: /neural/i, score: 100 },
  { pattern: /natural/i, score: 95 },
  { pattern: /wavenet/i, score: 85 },
  { pattern: /premium/i, score: 85 },
  { pattern: /enhanced/i, score: 80 },
  { pattern: /online/i, score: 60 },
  { pattern: /plus/i, score: 40 },
];

function scoreVoice(voice) {
  let score = 0;
  for (const { pattern, score: patternScore } of QUALITY_PATTERNS) {
    if (pattern.test(voice.name)) score = Math.max(score, patternScore);
  }
  // Cloud-backed voices (localService === false) are usually higher fidelity
  // than the OS's built-in offline voice, even without a name hint.
  if (voice.localService === false) score += 15;
  if (voice.default) score += 5;
  return score;
}

/**
 * Returns every installed voice that can speak languageCode, ranked best
 * first: exact BCP-47 match before same-language/different-region match,
 * and within each tier the most natural-sounding voice (by scoreVoice)
 * first. This is the "find best available voice" strategy — callers never
 * need to know the ranking rules, just take voices[0].
 */
function rankVoices(allVoices, languageCode) {
  const prefix = languageCode.split('-')[0].toLowerCase();
  return allVoices
    .filter((voice) => voice.lang === languageCode || voice.lang.toLowerCase().startsWith(prefix))
    .map((voice) => ({ voice, exact: voice.lang === languageCode, score: scoreVoice(voice) }))
    .sort((a, b) => {
      if (a.exact !== b.exact) return a.exact ? -1 : 1;
      return b.score - a.score;
    })
    .map((entry) => entry.voice);
}

/**
 * Browser-backed implementation using the SpeechSynthesis API.
 *
 * Voice selection strategy: language -> rank installed voices for that
 * language by how natural they sound (rankVoices) -> speak with the best
 * one, unless the user picked a specific voice in settings. If a language
 * has no installed voice at all (common for Haitian Creole), and the
 * language registry defines a ttsFallback, retry with that language's
 * voices instead of just skipping audio. If there's still nothing, speak()
 * calls onEnd() immediately rather than throwing — text stays on screen,
 * audio is just skipped, so patchy voice support never breaks the
 * conversation flow.
 */
export class WebTextToSpeechProvider extends TextToSpeechProvider {
  isSupported() {
    return !!getSynth();
  }

  getVoices(languageCode) {
    const synth = getSynth();
    if (!synth) return [];
    return rankVoices(synth.getVoices(), languageCode).map((voice) => ({ name: voice.name, lang: voice.lang }));
  }

  speak({ text, languageCode, fallbackLanguageCode, rate = 1, voiceName, onEnd }) {
    const synth = getSynth();
    if (!synth) {
      if (onEnd) onEnd();
      return;
    }

    const allVoices = synth.getVoices();
    let ranked = rankVoices(allVoices, languageCode);
    let effectiveLanguageCode = languageCode;
    let usingFallback = false;

    if (ranked.length === 0 && fallbackLanguageCode) {
      ranked = rankVoices(allVoices, fallbackLanguageCode);
      effectiveLanguageCode = fallbackLanguageCode;
      usingFallback = true;
    }

    if (ranked.length === 0) {
      if (onEnd) onEnd();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = effectiveLanguageCode;
    utterance.rate = rate;

    // A user-picked voice only applies to the language it was picked for —
    // once we've fallen back to a different language's voices, a preferred
    // name from the original language wouldn't exist among them anyway.
    const chosen = (!usingFallback && voiceName && allVoices.find((voice) => voice.name === voiceName)) || ranked[0];
    utterance.voice = chosen;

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
