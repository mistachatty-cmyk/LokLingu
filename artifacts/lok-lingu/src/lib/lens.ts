// Lok Lens inside LokLingu: the one place that knows LokLingu's keys. The engine itself is the shared @lok/lens (vendored in ./lok-lens).
import type { Lens, Pack } from './lok-lens';

export const LENS_ON_KEY = 'lok-lingu-lens';
export const LENS_LANG_KEY = 'lok-lingu-lang';     // the same language the player already studies
/** Screens where the answer is the point: Lens stays off so a quiz cannot be peeked at. */
export const LENS_OFF_ROUTES = ['/game', '/draw', '/vault', '/rush', '/study/deck', '/numbers/listen', '/numbers/everyday', '/phrases/missions', '/onboarding'];
const SPEAK: Record<string, string> = { es: 'es-ES', fr: 'fr-FR', it: 'it-IT', de: 'de-DE', ja: 'ja-JP', ko: 'ko-KR', pt: 'pt-BR', zh: 'zh-CN', ru: 'ru-RU', ar: 'ar-SA', hi: 'hi-IN', nl: 'nl-NL', pl: 'pl-PL', sv: 'sv-SE', tr: 'tr-TR', th: 'th-TH', vi: 'vi-VN' };
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
export const lensOn = () => read(LENS_ON_KEY) === 'on';
export const lensLang = () => (lensOn() ? read(LENS_LANG_KEY) ?? 'es' : '');

let route = '/';
export const setLensRoute = (r: string) => { route = r; instance?.refresh(); };
const allowed = () => !LENS_OFF_ROUTES.some((p) => route === p || route.startsWith(`${p}/`));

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
    getLang: lensLang, enabled: allowed, speakLang: (l) => SPEAK[l] ?? l,
    loadPack: async (l) => { const r = await fetch(`${import.meta.env.BASE_URL}lens/${l}.json`); return r.ok ? ((await r.json()) as Pack) : null; },
    strings: { none: 'No match yet', save: 'Save word', saved: 'Saved', close: 'Close', speak: 'Hear it', hint: 'Swipe across words to translate them', machine: 'Draft translation, not yet checked by a native speaker', onDevice: 'Translated on this device', wordByWord: 'Word by word. Real sentences change order and endings.' },
    feel: { open: (found) => { try { navigator.vibrate?.(found ? [8, 30, 12] : 6); } catch { /* no haptics */ } }, saved: () => { try { navigator.vibrate?.(10); } catch { /* no haptics */ } } },
  });
  return instance;
}
export function stopLens() { instance?.destroy(); instance = null; }
