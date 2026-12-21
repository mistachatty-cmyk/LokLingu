// VENDORED from Lok-EcoSystsem/lok-lens -- DO NOT EDIT HERE. Edit the package and run sync-lens.sh.
// Language pairs. Packs are stored once per language, lined up row by row with a shared list of concepts (English is the hub),
// so any pair (English to Spanish, Spanish to English, French to Japanese) is built on the fly from two small files.
import { tokenize, type Chunk, type Pack } from './match.ts';

export interface LensLang { code: string; name: string; native: string }
/** The 18 languages the ecosystem's parallel vocabulary covers. */
export const LENS_LANGS: LensLang[] = [
  { code: 'en', name: 'English', native: 'English' }, { code: 'es', name: 'Spanish', native: 'Español' }, { code: 'fr', name: 'French', native: 'Français' },
  { code: 'it', name: 'Italian', native: 'Italiano' }, { code: 'de', name: 'German', native: 'Deutsch' }, { code: 'pt', name: 'Portuguese', native: 'Português' },
  { code: 'nl', name: 'Dutch', native: 'Nederlands' }, { code: 'sv', name: 'Swedish', native: 'Svenska' }, { code: 'pl', name: 'Polish', native: 'Polski' },
  { code: 'tr', name: 'Turkish', native: 'Türkçe' }, { code: 'ru', name: 'Russian', native: 'Русский' }, { code: 'ar', name: 'Arabic', native: 'العربية' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी' }, { code: 'ja', name: 'Japanese', native: '日本語' }, { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'zh', name: 'Chinese', native: '中文' }, { code: 'th', name: 'Thai', native: 'ไทย' }, { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt' },
];
export const langName = (code: string) => LENS_LANGS.find((l) => l.code === code)?.name ?? code;
/** Languages written without spaces between words: translated pieces are joined with nothing between them. */
export const NO_SPACE = new Set(['ja', 'zh', 'th']);

/** The shared list of concepts, in English. Every language file is lined up with it (an empty string means "not covered"). */
export interface Concepts { words: string[]; phrases: string[] }
/** One language: its word for each concept, plus notes by position, plus aligned sentences keyed by their English text. */
export interface LangFile { lang: string; words: string[]; phrases: string[]; notes?: { w?: Record<number, string>; p?: Record<number, string> }; sentences?: Pack['sentences'] }

/** Build a pack for from-to, using the concept list and the two language files. English needs no file. */
export function pairPack(from: string, to: string, concepts: Concepts, files: Record<string, LangFile | undefined>): Pack | null {
  if (from === to) return null;
  const f = from === 'en' ? null : files[from] ?? null, t = to === 'en' ? null : files[to] ?? null;
  if ((from !== 'en' && !f) || (to !== 'en' && !t)) return null;
  const words: Pack['words'] = {}; const phrases: Chunk[] = [];
  const add = (kind: 'w' | 'p', list: string[]) => list.forEach((en, i) => {
    const a = f ? (kind === 'w' ? f.words[i] : f.phrases[i]) : en, b = t ? (kind === 'w' ? t.words[i] : t.phrases[i]) : en;
    if (!a || !b) return;
    const note = t ? t.notes?.[kind]?.[i] : undefined;
    const toks = tokenize(a);
    if (toks.length === 1 && kind === 'w') { const k = toks[0]!.norm; if (k && !(k in words)) words[k] = note ? [b, note] : [b]; }
    else if (toks.length) phrases.push(note ? [a, b, note] : [a, b]);
  });
  add('w', concepts.words); add('p', concepts.phrases);
  // Aligned sentences exist for English to X (in X's file). For the reverse, flip them.
  const sentences: Pack['sentences'] = from === 'en' && t?.sentences ? t.sentences : {};
  return { lang: to, from, sentences, phrases, words };
}
