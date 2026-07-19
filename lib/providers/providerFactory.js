import { WebSpeechToTextProvider } from './speechToText/WebSpeechToTextProvider';
import { HttpTranslationProvider } from './translation/HttpTranslationProvider';
import { WebTextToSpeechProvider } from './textToSpeech/WebTextToSpeechProvider';

/**
 * Single place where concrete provider implementations are chosen. Every
 * other client module asks for providers through these functions instead of
 * importing a concrete class, so swapping an implementation later (e.g. a
 * cloud STT provider instead of the browser's) only touches this file.
 */

/** @returns {import('./speechToText/SpeechToTextProvider').SpeechToTextProvider} */
export function getSpeechToTextProvider() {
  return new WebSpeechToTextProvider();
}

/** @returns {import('./translation/TranslationProvider').TranslationProvider} */
export function getTranslationProvider() {
  return new HttpTranslationProvider();
}

/** @returns {import('./textToSpeech/TextToSpeechProvider').TextToSpeechProvider} */
export function getTextToSpeechProvider() {
  return new WebTextToSpeechProvider();
}
