// Lok Lens inside LokLingu: the one place that knows LokLingu's keys. The engine itself is the shared @lok/lens (vendored in ./lok-lens).
import type { Lens, LensMode, Pack, PanelHost, PanelStrings, LangFile, Concepts } from './lok-lens';

export const LENS_ON_KEY = 'lok-lingu-lens';
const K = { lang: 'lok-lingu-lang', to: 'lok-lingu-lens-to', from: 'lok-lingu-lens-from', mode: 'lok-lingu-lens-mode', drip: 'lok-lingu-lens-drip' };
/** Screens where the answer is the point: Lens stays off so a quiz cannot be peeked at. */
export const LENS_OFF_ROUTES = ['/game', '/draw', '/vault', '/rush', '/study/deck', '/numbers/listen', '/numbers/everyday', '/phrases/missions', '/onboarding'];
const SPEAK: Record<string, string> = { en: 'en-US', es: 'es-ES', fr: 'fr-FR', it: 'it-IT', de: 'de-DE', ja: 'ja-JP', ko: 'ko-KR', pt: 'pt-BR', zh: 'zh-CN', ru: 'ru-RU', ar: 'ar-SA', hi: 'hi-IN', nl: 'nl-NL', pl: 'pl-PL', sv: 'sv-SE', tr: 'tr-TR', th: 'th-TH', vi: 'vi-VN' };
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

/** On unless the person switched it off (Eric 2026-12-21: Lens is on everywhere by default). */
export const lensOn = () => read(LENS_ON_KEY) !== 'off';
/** The language you are learning: its own choice once made, else the study language the rest of the app already uses. */
export const lensTo = () => read(K.to) ?? read(K.lang) ?? 'es';
/** The language the text on screen is written in (your own language). */
export const lensFrom = () => read(K.from) ?? 'en';
export const lensMode = (): LensMode => { const m = read(K.mode); return m === 'guess' || m === 'parallel' ? m : 'glance'; };
export const lensDrip = () => read(K.drip) === 'on';
export const lensLang = () => (lensOn() ? lensTo() : '');

let route = '/';
export const setLensRoute = (r: string) => { route = r; instance?.refresh(); };
const allowed = () => !LENS_OFF_ROUTES.some((p) => route === p || route.startsWith(`${p}/`));

// ---- packs: one small file per language, lined up with a shared concept list; any pair is built on demand ----
let concepts: Promise<Concepts> | null = null; const files = new Map<string, Promise<LangFile | undefined>>(); const pairs = new Map<string, Pack | null>();
const json = async <T>(p: string) => { const r = await fetch(`${import.meta.env.BASE_URL}lens/${p}.json`); if (!r.ok) throw new Error(p); return (await r.json()) as T; };
export async function loadPair(from: string, to: string): Promise<Pack | null> {
  const key = `${from}>${to}`; if (pairs.has(key)) return pairs.get(key) ?? null;
  try {
    const { pairPack } = await import('./lok-lens');
    concepts ??= json<Concepts>('concepts'); const c = await concepts;
    const get = (l: string) => { if (l === 'en') return Promise.resolve(undefined); if (!files.has(l)) files.set(l, json<LangFile>(l).catch(() => undefined)); return files.get(l)!; };
    const [a, b] = await Promise.all([get(from), get(to)]);
    const p = pairPack(from, to, c, { ...(a ? { [from]: a } : {}), ...(b ? { [to]: b } : {}) });
    // English to X carries aligned sentences; the reverse reads them backwards.
    if (p && to === 'en' && a?.sentences) { const { invertPack } = await import('./lok-lens'); const flipped = invertPack({ lang: from, from: 'en', sentences: a.sentences, phrases: [], words: {} }); p.sentences = flipped.sentences; }
    pairs.set(key, p); return p;
  } catch { pairs.set(key, null); return null; }
}

const STRINGS = { reveal: 'Reveal', none: 'No match yet', save: 'Save word', saved: 'Saved', close: 'Close', speak: 'Hear it', hint: 'Swipe across words to translate them', machine: 'Draft translation, not yet checked by a native speaker', onDevice: 'Translated on this device', wordByWord: 'Word by word. Real sentences change order and endings.' };
export const PANEL_STRINGS: PanelStrings = {
  title: 'Lok Lens: swipe to translate', note: 'Slide a finger across words on a reading screen to see them in the other language. It stays off on quizzes so answers are never given away.',
  from: 'Text is in', to: 'Show it in', swap: 'Swap the two languages', mode: 'How the card works', modeGlance: 'Show answer', modeGuess: 'Guess first', modeParallel: 'With sentence',
  drip: 'Underline saved words', dripNote: 'Words you saved are marked when they show up again.',
  tryTitle: 'Try it: type anything', tryHint: 'Type a message and see it in the other language. Known phrases are exact; the rest is checked word by word unless this device has its own translator.', tryButton: 'Translate', tryHear: 'Hear it',
  tryWorking: 'Working', tryKnown: 'Matched from our word lists.', tryDevice: 'Translated on this device.', tryWords: 'Draft, word by word. Words in brackets are not in our lists yet.', tryNone: 'Nothing to show yet.', tryUnknown: 'Not known:', tryGetDevice: 'Get on-device translator', tryClear: 'Clear',
  bankTitle: 'Saved words', bankNone: 'Words you save from the card show up here.', remove: 'Remove', practice: 'Practise these', reveal: 'Reveal', knew: 'Knew it', again: 'Again', done: 'Round finished', left: 'Left this round:',
  gapTitle: 'Not in our lists yet', gapCopy: 'Copy the list', gapCopied: 'Copied', sameLang: 'Pick two different languages',
};

/** The Settings panel's view of LokLingu. */
export function panelHost(): PanelHost {
  return {
    strings: PANEL_STRINGS,
    get: () => ({ on: lensOn(), from: lensFrom(), to: lensTo(), mode: lensMode(), drip: lensDrip() }),
    set: (p) => {
      if (p.on !== undefined) write(LENS_ON_KEY, p.on ? 'on' : 'off');
      if (p.from) write(K.from, p.from); if (p.to) write(K.to, p.to);
      if (p.mode) write(K.mode, p.mode); if (p.drip !== undefined) write(K.drip, p.drip ? 'on' : 'off');
    },
    getPack: loadPair, speakLang: (c) => SPEAK[c] ?? c,
    bank: () => instance?.bank() ?? (() => { try { return JSON.parse(read('lok-lingu-lens.bank') ?? '[]'); } catch { return []; } })(),
    removeSaved: (at) => { if (instance) instance.removeSaved(at); else write('lok-lingu-lens.bank', JSON.stringify((JSON.parse(read('lok-lingu-lens.bank') ?? '[]') as { at: number }[]).filter((x) => x.at !== at))); },
    gaps: () => { try { return JSON.parse(read('lok-lingu-lens.lensgaps') ?? '[]'); } catch { return []; } },
    changed: () => { window.dispatchEvent(new Event('lok-lens-change')); instance?.refresh(); },
  };
}

let instance: Lens | null = null;
export const lens = () => instance;
/** Loads the engine only when Lens is switched on, so it costs nothing at startup. */
export async function startLens(): Promise<Lens | null> {
  if (instance) return instance;
  if (!lensOn()) return null;
  const { createLens } = await import('./lok-lens');
  if (instance) return instance;
  instance = createLens({
    target: 'main p, main li, main h1, main h2, main h3, main h4, main dd, main td, main figcaption, main [data-lok-lens-zone]',
    prefix: 'lok-lingu-lens',
    getLang: lensLang, getFrom: lensFrom, getMode: lensMode, getDrip: lensDrip, enabled: allowed, speakLang: (l) => SPEAK[l] ?? l,
    loadPack: (to, from) => loadPair(from, to),
    strings: STRINGS,
    feel: { open: (found) => { try { navigator.vibrate?.(found ? [8, 30, 12] : 6); } catch { /* no haptics */ } }, saved: () => { try { navigator.vibrate?.(10); } catch { /* no haptics */ } } },
  });
  return instance;
}
export function stopLens() { instance?.destroy(); instance = null; }
