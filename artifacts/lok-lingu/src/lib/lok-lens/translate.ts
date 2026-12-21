// VENDORED from Lok-EcoSystsem/lok-lens -- DO NOT EDIT HERE. Edit the package and run sync-lens.sh.
// Typed translation: "type anything, get it in the other language". Honest about quality.
//  1. a phrase or sentence we know exactly,  2. the browser's own on-device translator (best quality, desktop Chrome and Edge),
//  3. word by word from the packs, clearly labelled a draft.
import { lookup, sentenceAt, tokenize, type Pack } from './match.ts';
import { NO_SPACE } from './packs.ts';

type TranslatorApi = { availability(o: object): Promise<string>; create(o: object): Promise<{ translate(s: string): Promise<string> }> };
const api = () => (typeof globalThis === 'undefined' ? undefined : (globalThis as unknown as { Translator?: TranslatorApi }).Translator);
const slow = (ms: number) => new Promise<null>((r) => setTimeout(() => r(null), ms));

export type DeviceState = 'none' | 'ready' | 'downloadable';
/** Is the on-device translator here, and is the model for this pair already installed? */
export async function deviceState(from: string, to: string): Promise<DeviceState> {
  const T = api(); if (!T) return 'none';
  try { const a = await Promise.race([T.availability({ sourceLanguage: from, targetLanguage: to }), slow(1500)]); return a === 'available' ? 'ready' : a === 'downloadable' || a === 'downloading' ? 'downloadable' : 'none'; } catch { return 'none'; }
}
/** Translate with the on-device model. `download` may start a download and must come from a tap. Null when not possible. */
export async function deviceTranslate(from: string, to: string, text: string, download = false, onProgress?: (p: number) => void): Promise<string | null> {
  const T = api(); if (!T) return null; const st = await deviceState(from, to);
  if (st === 'none' || (st === 'downloadable' && !download)) return null;
  try {
    const run = async () => { const tr = await T.create({ sourceLanguage: from, targetLanguage: to, monitor: (m: { addEventListener(e: string, f: (x: { loaded: number }) => void): void }) => m.addEventListener('downloadprogress', (e) => onProgress?.(e.loaded)) }); return tr.translate(text); };
    return (await Promise.race([run(), slow(st === 'downloadable' ? 120000 : 5000)])) as string | null;
  } catch { return null; }
}

export interface Translated { text: string; via: 'known' | 'device' | 'words' | 'none'; unknown: string[] }
const glue = (to: string, parts: string[]) => parts.join(NO_SPACE.has(to) ? '' : ' ');

/** Word by word, longest known phrase first. Unknown words stay as they were, in brackets. */
export function wordByWord(pack: Pack, text: string, to: string): Translated {
  const out: string[] = []; const unknown: string[] = []; let exact = true;
  let pos = 0;
  while (pos < text.length) {
    const { s, at } = sentenceAt(text, pos); if (!s) break;
    const toks = tokenize(s); const parts: string[] = [];
    let i = 0;
    while (i < toks.length) {
      let hit = null as ReturnType<typeof lookup>;
      for (let len = Math.min(10, toks.length - i); len >= 1 && !hit; len--) { const h = lookup(pack, s, i, i + len - 1); if (h && h.first === i && !h.gloss) hit = h; }
      if (hit) { parts.push(hit.to); i = hit.last + 1; } else { parts.push(`[${toks[i]!.text}]`); unknown.push(toks[i]!.text); exact = false; i++; }
    }
    out.push(glue(to, parts)); pos = at + s.length; if (pos <= at) break; while (text[pos] === ' ' || text[pos] === '\n') pos++;
  }
  void exact; return { text: out.join(' '), via: unknown.length === 0 ? 'known' : 'words', unknown };
}

/** The full typed translator. Tries the best way first. */
export async function translateText(text: string, o: { pack: Pack | null; from: string; to: string; download?: boolean; onProgress?: (p: number) => void }): Promise<Translated> {
  const t = text.trim(); if (!t) return { text: '', via: 'none', unknown: [] };
  if (o.pack) { const toks = tokenize(t); const h = toks.length ? lookup(o.pack, t, 0, toks.length - 1) : null; if (h && h.first === 0 && h.last === toks.length - 1 && !h.gloss) return { text: h.sentenceTo ?? h.to, via: 'known', unknown: [] }; }
  const dev = await deviceTranslate(o.from, o.to, t, o.download, o.onProgress); if (dev) return { text: dev, via: 'device', unknown: [] };
  if (!o.pack) return { text: '', via: 'none', unknown: [] };
  return wordByWord(o.pack, t, o.to);
}
