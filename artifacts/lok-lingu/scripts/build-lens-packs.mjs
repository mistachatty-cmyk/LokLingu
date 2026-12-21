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
let bad = 0; const report = [];
VOCAB_LANGS.forEach((lang, li) => {
  const words = {}, ph = [], seen = new Set();
  for (const r of vocab) {
    if (r.length !== width) { bad++; continue; }
    const en = r[1].trim(), to = r[2 + li]?.trim(); if (!en || !to) continue;
    const k = norm(en); if (!k) continue;
    if (wordCount(en) === 1) { words[k] ??= [to]; } else if (!seen.has(k)) { seen.add(k); ph.push([en, to]); }
  }
  for (const r of phrases) {
    if (r.length !== width) { bad++; continue; }
    const en = r[1].trim(), to = r[2 + li]?.trim(); if (!en || !to) continue;
    const k = en.toLowerCase().replace(/[^\p{L}\p{N}' ]+/gu, ' ').trim().replace(/\s+/g, ' ');
    if (wordCount(en) === 1) words[k] ??= [to]; else if (!seen.has(k)) { seen.add(k); ph.push([en, to]); }
  }
  // LokLingu's game word lists (animals, food, house, colors...): English meaning -> word in this language.
  for (const list of Object.values(FALLBACK_WORDS[lang] ?? {})) for (const e of list) {
    for (const alt of String(e.translation ?? '').replace(/\([^)]*\)/g, '').split(/[\/,;]/)) {
      const en = alt.trim().replace(/^(to|a|an|the)\s+/i, ''); if (!en || !e.word) continue;
      if (wordCount(en) === 1) words[norm(en)] ??= [e.word]; else { const k = en.toLowerCase(); if (!seen.has(k)) { seen.add(k); ph.push([en, e.word]); } }
    }
  }
  // Shared aligned sentences from the universal Lens package win over our word lists.
  const shared = new URL(`../src/lib/lok-lens/packs/${lang}.json`, import.meta.url);
  const extra = existsSync(shared) ? JSON.parse(readFileSync(shared, 'utf8')) : { sentences: {}, phrases: [], words: {} };
  const pack = { lang, source: 'LokLingu editorial draft, not native reviewed', sentences: extra.sentences, phrases: [...extra.phrases, ...ph.filter((p) => !extra.phrases.some((q) => q[0].toLowerCase() === p[0].toLowerCase()))], words: { ...words, ...extra.words } };
  const text = JSON.stringify(pack);
  report.push(`${lang}: ${Object.keys(words).length} words, ${ph.length} phrases, ${(text.length / 1024).toFixed(0)} KB`);
  if (!check) writeFileSync(new URL(`${lang}.json`, out), text);
});
console.log(report.join('\n'));
if (bad) { console.error(`${bad} rows had the wrong number of columns`); process.exit(1); }
