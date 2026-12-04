/* ------------------------------------------------------------------
   LokLingu — speech utilities
   Voice selection + matching. The default SpeechSynthesis voice is
   usually the worst one installed; this picks the best available.
------------------------------------------------------------------ */

const TTS_LANG_MAP: Record<string, string> = {
  es: 'es-ES',
  fr: 'fr-FR',
  it: 'it-IT',
  de: 'de-DE',
  ja: 'ja-JP',
  pt: 'pt-BR',
  zh: 'zh-CN',
  ko: 'ko-KR',
  ru: 'ru-RU',
  ar: 'ar-SA',
  hi: 'hi-IN',
  nl: 'nl-NL',
  pl: 'pl-PL',
  sv: 'sv-SE',
  tr: 'tr-TR',
  th: 'th-TH',
  vi: 'vi-VN',
  en: 'en-US',
};

export function toLocale(language: string): string {
  return TTS_LANG_MAP[language] || language;
}

let voiceCache: SpeechSynthesisVoice[] = [];

export function primeVoices(): () => void {
  if (typeof window === 'undefined' || !window.speechSynthesis) return () => {};
  const refresh = () => {
    voiceCache = window.speechSynthesis.getVoices();
  };
  refresh();
  window.speechSynthesis.addEventListener('voiceschanged', refresh);
  return () => window.speechSynthesis.removeEventListener('voiceschanged', refresh);
}

function scoreVoice(v: SpeechSynthesisVoice, locale: string): number {
  const name = v.name.toLowerCase();
  const vlang = v.lang.replace('_', '-').toLowerCase();
  let s = 0;

  if (vlang === locale.toLowerCase()) s += 40;
  if (/natural|neural|premium|enhanced|wavenet/.test(name)) s += 30;
  if (/google/.test(name)) s += 20;
  if (/microsoft/.test(name)) s += 14;
  if (/siri/.test(name)) s += 12;
  if (v.localService) s += 4;
  if (/compact|espeak|novelty|eloquence|fred|albert/.test(name)) s -= 40;

  return s;
}

export function pickVoice(locale: string): SpeechSynthesisVoice | null {
  if (!voiceCache.length && typeof window !== 'undefined' && window.speechSynthesis) {
    voiceCache = window.speechSynthesis.getVoices();
  }
  const base = locale.split('-')[0].toLowerCase();
  const pool = voiceCache.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(base));
  if (!pool.length) return null;
  return [...pool].sort((a, b) => scoreVoice(b, locale) - scoreVoice(a, locale))[0];
}

export interface SpeakOptions {
  slow?: boolean;
}

/**
 * Resolves once playback has genuinely finished, so a caller can safely
 * re-arm the microphone afterwards.
 *
 * Without this, "pronounce slowly" was fire-and-forget while the mic
 * stayed hot: on any device without headphones or echo cancellation, the
 * speaker audio saying the exact target word bled back into the mic and
 * the recognizer heard it, registering as if the player had spoken —
 * looking exactly like the word being skipped for no reason. Playback
 * end, not click time, is the only correct moment to resume listening.
 *
 * The 'end' event can be swallowed on some engines when `cancel()` is
 * called mid-utterance (e.g. spamming the pronounce button), so a
 * timeout derived from the utterance length is a hard backstop —
 * otherwise the mic could stay paused forever on that one dropped event.
 */
export function speakWord(word: string, language: string, opts: SpeakOptions = {}): Promise<void> {
  if (typeof window === 'undefined' || !window.speechSynthesis || !word) {
    return Promise.resolve();
  }

  const locale = toLocale(language);
  window.speechSynthesis.cancel();

  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(word);
    u.lang = locale;
    u.rate = opts.slow ? 0.5 : 0.9;
    u.pitch = 1;
    u.volume = 1;

    const voice = pickVoice(locale);
    if (voice) u.voice = voice;

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(backstop);
      resolve();
    };
    u.onend = finish;
    u.onerror = finish;

    // ~150ms/char at the slowest rate is a generous overestimate; the
    // point is only to guarantee the mic is never stuck muted.
    const backstop = setTimeout(finish, Math.max(1500, word.length * 150));

    window.speechSynthesis.speak(u);
  });
}

export function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** Normalize punctuation and canonical Unicode without dropping script marks.
 * No substring, edit-distance, or unordered partial phrase acceptance.
 */
export function normalize(str: string): string {
  return str.normalize('NFC').toLowerCase()
    .replace(/[’‘]/g, "'").replace(/[‐‑–—]/g, '-')
    .replace(/[^\p{L}\p{M}\p{N}\s'-]/gu, ' ')
    .trim().replace(/\s+/g, ' ');
}

export type AnswerTolerance = 'strict' | 'normal' | 'loose';

/** Typed recall always requires the actual written target (including accents). */
export function matchTypedAnswer(answer: string, target: string): boolean {
  const a = normalize(answer);
  return !!a && a === normalize(target);
}

/** Speech recognizers may return explicit alternate readings, but never
 * earn a reward merely because a different word is one edit away. */
export function matchWord(
  transcript: string, target: string, alternates: string[] = [],
  tolerance: AnswerTolerance = 'normal',
): boolean {
  const a = normalize(transcript);
  if (!a) return false;
  const candidates = (tolerance === 'strict' ? [target] : [target, ...alternates])
    .map(normalize).filter(Boolean);
  if (candidates.includes(a)) return true;
  // Loose mode tolerates hyphen-versus-space transcription only, not
  // missing letters, syllables or accents (which can change meaning).
  if (tolerance === 'loose') {
    const spaces = (v: string) => v.replace(/-/g, ' ').replace(/\s+/g, ' ');
    return candidates.some((v) => spaces(v) === spaces(a));
  }
  return false;
}
