import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { FALLBACK_WORDS } from '../src/lib/offline-data.ts';
const script=fileURLToPath(new URL('../scripts/export-vocabulary-review.mjs',import.meta.url));
test('review queue exports each active entry in a language with unchanged stable index and pending status',()=>{
 for(const language of ['es','ar','ja']){
  const lines=execFileSync(process.execPath,[script,language],{encoding:'utf8'}).trim().split('\n').map(JSON.parse);
  const expected=Object.entries(FALLBACK_WORDS[language]).flatMap(([category,entries])=>entries.map(e=>[language+':'+category+':'+e.index,e.word,e.translation]));
  assert.deepEqual(lines.map(e=>[e.id,e.word,e.englishMeaning]),expected);
  assert.ok(lines.every(e=>e.reviewStatus==='pending'&&e.reviewer===null));
 }
 assert.notEqual(spawnSync(process.execPath,[script,'missing']).status,0);
});
