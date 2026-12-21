// Lok Lens in LokLingu: packs exist for every study language and the matcher gives the right answers on them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { VOCAB_LANGS } from '../src/data/vocabulary-languages.ts';
import { lookup } from '../src/lib/lok-lens/match.ts';
const pack = (l) => JSON.parse(readFileSync(new URL(`../public/lens/${l}.json`, import.meta.url), 'utf8'));
test('a pack exists for all 17 study languages and is not tiny', () => {
  for (const l of VOCAB_LANGS) { assert.ok(existsSync(new URL(`../public/lens/${l}.json`, import.meta.url)), l); const p = pack(l); assert.equal(p.lang, l); assert.ok(Object.keys(p.words).length > 500, `${l} words`); assert.ok(p.phrases.length > 200, `${l} phrases`); }
});
test('the flagship example: I like French fries (Spanish, aligned sentence)', () => {
  const h = lookup(pack('es'), 'I like French fries', 3, 3); assert.equal(h.tier, 0); assert.equal(h.to, 'las papas fritas'); assert.equal(h.sentenceTo, 'Me gustan las papas fritas.');
});
test('every language answers a basic word', () => { for (const l of VOCAB_LANGS) { const h = lookup(pack(l), 'the mother', 1, 1); assert.ok(h && h.to, `${l} mother`); } });
test('packs carry no emoji', () => { for (const l of VOCAB_LANGS) assert.ok(!/\p{Extended_Pictographic}/u.test(readFileSync(new URL(`../public/lens/${l}.json`, import.meta.url), 'utf8')), l); });
