// VENDORED from Lok-EcoSystsem/lok-lens -- DO NOT EDIT HERE. Edit the package and run sync-lens.sh.
// Lok Lens, the matching rules. Pure functions, no screen code, so they can be tested.
// Tiers: 0 = a whole sentence we have aligned, 1 = a known phrase or word. (Tier 2, an on-device engine, lives in lens.ts.)
export type Chunk = [en: string, to: string, note?: string];
export interface Pack {
  lang: string;
  /** Language the keys are written in. Default 'en'. English word endings (fries, poked) are only stripped when this is 'en'. */
  from?: string;
  sentences: Record<string, { to: string; chunks: Chunk[] }>;
  phrases: Chunk[];
  words: Record<string, [to: string, note?: string]>;
}
export interface Tok { text: string; norm: string; start: number; end: number }
export interface Hit { tier: 0 | 1; from: string; to: string; sentenceTo?: string; note?: string; first: number; last: number; gloss?: [from: string, to: string][] }

/** Lowercase, straight apostrophes, no edge punctuation. */
export const norm = (w: string) => w.toLowerCase().replace(/[\u2019]/g, "'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

/** Words with their positions. Uses the browser's word splitter when there is one, so languages without spaces work too. */
export function tokenize(s: string): Tok[] {
  const out: Tok[] = [];
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: object) => { segment: (t: string) => Iterable<{ segment: string; index: number; isWordLike?: boolean }> } }).Segmenter;
  if (Seg) {
    for (const g of new Seg(undefined, { granularity: 'word' }).segment(s)) if (g.isWordLike) out.push({ text: g.segment, norm: norm(g.segment), start: g.index, end: g.index + g.segment.length });
  } else {
    for (const m of s.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'\u2019]*/gu)) out.push({ text: m[0], norm: norm(m[0]), start: m.index ?? 0, end: (m.index ?? 0) + m[0].length });
  }
  return out;
}

/** The sentence a character sits in, with its offset in the full text. */
export function sentenceAt(text: string, pos: number): { s: string; at: number } {
  const re = /[^.!?]+[.!?]*\s*/g; let m: RegExpExecArray | null;
  while ((m = re.exec(text))) if (pos < m.index + m[0].length) return { s: m[0].trim(), at: m.index + (m[0].length - m[0].trimStart().length) };
  return { s: text.trim(), at: 0 };
}

const index = new WeakMap<Pack, Map<string, Chunk>>();
/** A quick lookup of known phrases by their plain-word key, built once per pack. */
const phraseMap = (pack: Pack) => { let m = index.get(pack); if (!m) { m = new Map(); for (const p of pack.phrases) if (!m.has(key(p[0]))) m.set(key(p[0]), p); index.set(pack, m); } return m; };
const key = (s: string) => tokenize(s).map((t) => t.norm).join(' ');
/** Where a phrase sits in a list of tokens (token index of its first word), or -1. */
function find(toks: Tok[], phrase: string): number {
  const p = key(phrase).split(' '); if (!p[0]) return -1;
  for (let i = 0; i + p.length <= toks.length; i++) if (p.every((w, k) => toks[i + k]!.norm === w)) return i;
  return -1;
}

/** Base forms to try for a word: fries -> fry, poked -> poke, running -> run. */
export function bases(w: string): string[] {
  const c = [w];
  if (w.endsWith("'s")) c.push(w.slice(0, -2));
  if (w.endsWith('ies')) c.push(`${w.slice(0, -3)}y`);
  if (w.endsWith('es')) c.push(w.slice(0, -2));
  if (w.endsWith('s')) c.push(w.slice(0, -1));
  if (w.endsWith('ed')) { c.push(w.slice(0, -2), w.slice(0, -1)); if (/(.)\1ed$/.test(w)) c.push(w.slice(0, -3)); }
  if (w.endsWith('ing')) { c.push(w.slice(0, -3), `${w.slice(0, -3)}e`); if (/(.)\1ing$/.test(w)) c.push(w.slice(0, -4)); }
  return c;
}

/**
 * Look up tokens first..last of one sentence (token numbers count within that sentence).
 * Snaps outward to whole phrases, so touching "fries" gives "papas fritas", not a single odd word.
 */
export function lookup(pack: Pack, sentence: string, first: number, last: number): Hit | null {
  const toks = tokenize(sentence);
  if (!toks.length || first < 0 || last >= toks.length) return null;
  const from = (a: number, b: number) => sentence.slice(toks[a]!.start, toks[b]!.end);
  // Tier 0: this exact sentence is aligned.
  const pair = pack.sentences[key(sentence)];
  if (pair) {
    const hits = pair.chunks.map((c) => ({ c, i: find(toks, c[0]), n: key(c[0]).split(' ').length })).filter((h) => h.i >= 0 && h.i <= last && h.i + h.n - 1 >= first);
    if (hits.length) {
      hits.sort((a, b) => a.i - b.i);
      const a = Math.min(...hits.map((h) => h.i)), b = Math.max(...hits.map((h) => h.i + h.n - 1));
      return { tier: 0, from: from(a, b), to: hits.map((h) => h.c[1]).join(' '), sentenceTo: pair.to, note: hits.map((h) => h.c[2]).find(Boolean), first: a, last: b };
    }
  }
  // Tier 1a: the longest known phrase that holds the touched words.
  const want = last - first + 1;
  const known = phraseMap(pack);
  for (let len = Math.min(10, toks.length); len >= want; len--) {
    for (let s = Math.max(0, last - len + 1); s <= Math.min(first, toks.length - len); s++) {
      const ph = known.get(toks.slice(s, s + len).map((t) => t.norm).join(' '));
      if (ph) return { tier: 1, from: from(s, s + len - 1), to: ph[1], sentenceTo: pair?.to, note: ph[2], first: s, last: s + len - 1 };
    }
  }
  // Tier 1b: word by word, only when every touched word is known. More than one word is shown as a list of
  // separate meanings, never glued into a made-up sentence (word order and endings differ between languages).
  const parts: [string, string][] = []; let note: string | undefined;
  for (let i = first; i <= last; i++) {
    const w = (pack.from && pack.from !== 'en' ? [toks[i]!.norm] : bases(toks[i]!.norm)).map((b) => pack.words[b]).find(Boolean);
    if (!w) return null;
    parts.push([toks[i]!.text, w[0]]); note ??= w[1];
  }
  if (parts.length === 1) return { tier: 1, from: from(first, last), to: parts[0]![1], sentenceTo: pair?.to, note, first, last };
  return { tier: 1, from: from(first, last), to: parts.map((p) => p[1]).join(' \u00b7 '), sentenceTo: pair?.to, note, first, last, gloss: parts };
}

/** Turn an English-to-X pack around into X-to-English: the same aligned sentences, phrases and words, read the other way. */
export function invertPack(p: Pack, englishLang = 'en'): Pack {
  const words: Pack['words'] = {}; const phrases: Chunk[] = [];
  for (const [en, v] of Object.entries(p.words)) { const k = key(v[0]); if (k && !(k in words) && tokenize(v[0]).length === 1) words[k] = [en, v[1]]; }
  for (const c of p.phrases) { if (tokenize(c[1]).length > 1) phrases.push([c[1], c[0], c[2]]); else if (!(key(c[1]) in words)) words[key(c[1])] = [c[0], c[2]]; }
  const sentences: Pack['sentences'] = {};
  for (const [enKey, sen] of Object.entries(p.sentences)) {
    const back = enKey.charAt(0).toUpperCase() + enKey.slice(1) + '.';
    sentences[key(sen.to)] = { to: back, chunks: sen.chunks.map((c) => [c[1], c[0], c[2]] as Chunk) };
  }
  return { lang: englishLang, from: p.lang, sentences, phrases, words };
}
