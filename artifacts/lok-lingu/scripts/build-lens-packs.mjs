// Builds the Lok Lens packs (English to each learning language) from LokLingu's own parallel vocabulary and phrase rows.
// Output: public/lens/<lang>.json, loaded on demand by the Lens. Run: node scripts/build-lens-packs.mjs  (add --check to verify without writing)
// STATUS of the data: editorial draft, not native reviewed. The Lens card says so ("machine translated").
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { VOCAB_LANGS } from '../src/data/vocabulary-languages.ts';
import { VOCAB_ROWS } from '../src/data/vocabulary-pack.ts';
import { VOCAB_ROWS_02 } from '../src/data/vocabulary-pack-02.ts';
import { VOCAB_ROWS_03 } from '../src/data/vocabulary-pack-03.ts';
import { VOCAB_ROWS_04 } from '../src/data/vocabulary-pack-04.ts';
import { VOCAB_ROWS_05 } from '../src/data/vocabulary-pack-05.ts';
import { VOCAB_ROWS_06 } from '../src/data/vocabulary-pack-06.ts';
import { VOCAB_ROWS_07 } from '../src/data/vocabulary-pack-07.ts';
import { VOCAB_ROWS_08 } from '../src/data/vocabulary-pack-08.ts';
import { VOCAB_ROWS_09 } from '../src/data/vocabulary-pack-09.ts';
import { VOCAB_ROWS_10 } from '../src/data/vocabulary-pack-10.ts';
import { VOCAB_ROWS_11 } from '../src/data/vocabulary-pack-11.ts';
import { VOCAB_ROWS_12 } from '../src/data/vocabulary-pack-12.ts';
import { FALLBACK_WORDS } from '../src/lib/offline-data.ts';
import { PHRASE_VOCAB_ROWS, PHRASE_VOCAB_ROWS_02 } from '../src/data/practical-phrases.ts';

const norm = (w) => w.toLowerCase().replace(/[\u2019]/g, "'").replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
const wordCount = (s) => [...s.matchAll(/[\p{L}\p{N}][\p{L}\p{N}'\u2019]*/gu)].length;
const rows = (s) => (typeof s === 'string' ? s.split('\n') : s).map((r) => r.trim()).filter(Boolean).map((r) => r.split('|'));
const vocab = [VOCAB_ROWS, VOCAB_ROWS_02, VOCAB_ROWS_03, VOCAB_ROWS_04, VOCAB_ROWS_05, VOCAB_ROWS_06, VOCAB_ROWS_07, VOCAB_ROWS_08, VOCAB_ROWS_09, VOCAB_ROWS_10, VOCAB_ROWS_11, VOCAB_ROWS_12].flatMap(rows);
const phrases = [...PHRASE_VOCAB_ROWS, ...PHRASE_VOCAB_ROWS_02].map((r) => (typeof r === 'string' ? r.split('|') : r));
const check = process.argv.includes('--check');
const out = new URL('../public/lens/', import.meta.url);
if (!check) mkdirSync(out, { recursive: true });

const width = 2 + VOCAB_LANGS.length;
const plain = (en) => en.toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, ' ').trim().replace(/\s+/g, ' ');
let bad = 0;
// Every language is stored lined up with one shared list of English concepts, so any pair can be built in the browser.
const conceptW = new Map(), conceptP = new Map();   // key -> index
const perLang = Object.fromEntries(VOCAB_LANGS.map((l) => [l, { W: new Map(), P: new Map(), nW: new Map(), nP: new Map() }]));
const see = (map, k, en) => { if (!map.has(k)) map.set(k, { en, i: map.size }); return map.get(k); };
const put = (lang, en, to, note) => {
  if (!en || !to) return; const L = perLang[lang]; const k = plain(en); if (!k) return;
  const single = wordCount(en) === 1;
  const c = see(single ? conceptW : conceptP, single ? norm(en) : k, single ? norm(en) : en.trim());
  const m = single ? L.W : L.P; if (!m.has(c.i)) { m.set(c.i, to); if (note) (single ? L.nW : L.nP).set(c.i, note); }
};
const cleanEn = (t) => String(t ?? '').replace(/\([^)]*\)/g, '').split(/[\/,;]/).map((x) => x.trim().replace(/^(to|a|an|the)\s+/i, '')).filter(Boolean);
VOCAB_LANGS.forEach((lang, li) => {
  for (const r of [...vocab, ...phrases]) { if (r.length !== width) { bad++; continue; } put(lang, r[1].trim(), r[2 + li]?.trim()); }
  for (const list of Object.values(FALLBACK_WORDS[lang] ?? {})) for (const e of list) for (const en of cleanEn(e.translation)) put(lang, en, e.word);
  const shared = new URL(`../src/lib/lok-lens/packs/${lang}.json`, import.meta.url);
  if (existsSync(shared)) { const x = JSON.parse(readFileSync(shared, 'utf8')); for (const [en, v] of Object.entries(x.words)) { const c = see(conceptW, norm(en), norm(en)); perLang[lang].W.set(c.i, v[0]); if (v[1]) perLang[lang].nW.set(c.i, v[1]); } for (const c0 of x.phrases) { const c = see(conceptP, plain(c0[0]), c0[0]); perLang[lang].P.set(c.i, c0[1]); if (c0[2]) perLang[lang].nP.set(c.i, c0[2]); } }
});
const list = (m) => [...m.values()].sort((a, b) => a.i - b.i).map((v) => v.en);
const concepts = { words: list(conceptW), phrases: list(conceptP) };
const report = [`concepts: ${concepts.words.length} words, ${concepts.phrases.length} phrases`];
if (!check) writeFileSync(new URL('concepts.json', out), JSON.stringify(concepts));
VOCAB_LANGS.forEach((lang) => {
  const L = perLang[lang]; const arr = (m, n) => Array.from({ length: n }, (_, i) => m.get(i) ?? '');
  const notes = (m) => Object.fromEntries([...m.entries()]);
  const shared = new URL(`../src/lib/lok-lens/packs/${lang}.json`, import.meta.url);
  const sentences = existsSync(shared) ? JSON.parse(readFileSync(shared, 'utf8')).sentences : undefined;
  const file = { lang, source: 'LokLingu editorial draft, not native reviewed', words: arr(L.W, concepts.words.length), phrases: arr(L.P, concepts.phrases.length), notes: { w: notes(L.nW), p: notes(L.nP) }, ...(sentences ? { sentences } : {}) };
  const text = JSON.stringify(file);
  report.push(`${lang}: ${L.W.size} words, ${L.P.size} phrases, ${(text.length / 1024).toFixed(0)} KB`);
  if (!check) writeFileSync(new URL(`${lang}.json`, out), text);
});
console.log(report.join('\n'));
if (bad) { console.error(`${bad} rows had the wrong number of columns`); process.exit(1); }
