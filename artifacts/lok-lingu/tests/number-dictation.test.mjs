import test from 'node:test';
import assert from 'node:assert/strict';
import {makeDictationNumber,matchDictation} from '../src/lib/number-dictation.ts';
test('dictation preserves every digit, including numbers beyond safe integer range',()=>{
  assert.equal(makeDictationNumber(1,()=>0),'0');
  assert.equal(makeDictationNumber(100,()=>0),'1'+'0'.repeat(99));
  assert.equal(makeDictationNumber(100,()=>.999),'9'.repeat(100));
  assert.throws(()=>makeDictationNumber(0));
  assert.throws(()=>makeDictationNumber(101));
  assert.ok(matchDictation('123456789012345678901','123456789012345678901'));
  assert.ok(!matchDictation('123456789012345678902','123456789012345678901'));
  assert.ok(matchDictation('١٢٣','123'));
  assert.ok(matchDictation('０１２３','123'));
  for(const v of ['123.0','12','1e3','-123','1,23',''])assert.equal(matchDictation(v,'123'),false);
});
