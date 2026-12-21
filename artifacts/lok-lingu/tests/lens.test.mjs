// Lok Lens in LokLingu: packs exist for every study language, line up with the concept list, and any pair works.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { VOCAB_LANGS } from '../src/data/vocabulary-languages.ts';
import { lookup } from '../src/lib/lok-lens/match.ts';
import { pairPack } from '../src/lib/lok-lens/packs.ts';
const j = (n) => JSON.parse(readFileSync(new URL(`../public/lens/${n}.json`, import.meta.url), 'utf8'));
const concepts = j('concepts'); const files = Object.fromEntries(VOCAB_LANGS.map((l) => [l, j(l)]));
test('a file exists for all 17 study languages and lines up with the concepts', () => {
  for (const l of VOCAB_LANGS) { assert.ok(existsSync(new URL(`../public/lens/${l}.json`, import.meta.url)), l); const f = files[l]; assert.equal(f.lang, l); assert.equal(f.words.length, concepts.words.length, `${l} words aligned`); assert.equal(f.phrases.length, concepts.phrases.length, `${l} phrases aligned`); assert.ok(f.words.filter(Boolean).length > 900, `${l} word coverage`); }
});
test('the flagship example: I like French fries (English to Spanish, aligned sentence)', () => {
  const h = lookup(pairPack('en', 'es', concepts, files), 'I like French fries', 3, 3); assert.equal(h.tier, 0); assert.equal(h.to, 'las papas fritas'); assert.equal(h.sentenceTo, 'Me gustan las papas fritas.');
});
test('every language works both ways with English', () => { for (const l of VOCAB_LANGS) { const a = lookup(pairPack('en', l, concepts, files), 'the mother', 1, 1); assert.ok(a && a.to, `en>${l}`); const back = lookup(pairPack(l, 'en', concepts, files), a.to, 0, 0); assert.ok(back && /mother/i.test(back.to), `${l}>en: ${a.to} -> ${back?.to}`); } });
test('non-English pairs work (French to Japanese)', () => { const f = lookup(pairPack('fr', 'ja', concepts, files), 'la mère', 1, 1); assert.ok(f && f.to, JSON.stringify(f)); });
test('packs carry no emoji', () => { for (const l of VOCAB_LANGS) assert.ok(!/\p{Extended_Pictographic}/u.test(readFileSync(new URL(`../public/lens/${l}.json`, import.meta.url), 'utf8')), l); });
