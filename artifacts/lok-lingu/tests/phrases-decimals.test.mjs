import test from 'node:test';
import assert from 'node:assert/strict';
import {VOCAB_LANGS} from '../src/data/vocabulary-pack.ts';
import {PRACTICAL_PHRASES} from '../src/data/practical-phrases.ts';
import {getPhraseDeck,CONTEXTS} from '../src/lib/phrasebook.ts';
import {FALLBACK_WORDS} from '../src/lib/offline-data.ts';
import {parseDecimal,readDecimal,matchDecimal,makeDecimalChallenge,decimalSeparator} from '../src/lib/decimal-reading.ts';
test('816 phrase translations are active in the shared catalog, all eight contextual decks',()=>{
  assert.equal(PRACTICAL_PHRASES.length,48);
  assert.equal(new Set(PRACTICAL_PHRASES.map(p=>p.id)).size,48);
  for(const lang of VOCAB_LANGS)for(const c of CONTEXTS){
    const deck=getPhraseDeck(lang,c.id);assert.equal(deck.length,6,lang+' '+c.id);
    for(const item of deck)assert.ok(FALLBACK_WORDS[lang][item.category].some(w=>w.word===item.word&&w.translation===item.meaning));
  }
  assert.deepEqual(getPhraseDeck('__proto__','conversation'),[]);
});
test('catalog expands beyond 15k while maintaining all 17 languages',()=>{
  const count=Object.values(FALLBACK_WORDS).flatMap(Object.values).reduce((n,list)=>n+list.length,0);
  assert.ok(count>=15075);assert.equal(Object.keys(FALLBACK_WORDS).length,17);
});
test('exact decimal parser preserves signs, zero scale and native digits',()=>{
  assert.equal(parseDecimal('-000.050','en').canonical,'-0.050');
  assert.equal(parseDecimal('١٢٫٠٥٠','ar-EG').canonical,'12.050');
  assert.equal(parseDecimal('１２.０５０','ja').canonical,'12.050');
  assert.equal(parseDecimal('१२.०५०','hi').canonical,'12.050');
  assert.equal(parseDecimal('12,050','es').canonical,'12.050');
  assert.equal(parseDecimal('9'.repeat(100)+'.'+'0'.repeat(100),'en').fraction.length,100);
  for(const n of ['1','1.','1e3','1,234.5','1.234,5','1. 2','1.2.3','+1.2','NaN','-','9'.repeat(101)+'.1','1.'+'0'.repeat(101)])assert.equal(parseDecimal(n,'en'),null,n);
  assert.equal(decimalSeparator('es'),',');
});
test('all 17 language readouts preserve fractional digit sequence, editorial decimal separator',()=>{
  for(const lang of VOCAB_LANGS){
    const value=readDecimal('-12.050',lang);assert.ok(value,lang);assert.equal(value.canonical,'-12.050');assert.ok(value.word&&value.separatorWord);assert.doesNotMatch(value.word,/undefined|NaN/);
    assert.notEqual(value.word,readDecimal('-12.05',lang).word);
    assert.notEqual(value.word,readDecimal('12.050',lang).word);
  }
  assert.equal(readDecimal('12.050','es').word,'doce coma cero cinco cero');
  assert.equal(readDecimal('-0.02','en').word,'minus zero point zero two');
  assert.equal(readDecimal('1.2','__proto__'),null);
});
test('challenge matching refuses rounding, missing sign, dropped zeros and malformed inputs',()=>{
  assert.ok(matchDecimal('12,050','12.050','es'));
  assert.ok(matchDecimal('١٢٫٠٥٠','12.050','ar-EG'));
  for(const v of ['12.05','12.0500','12.051','-12.050','12. 050','12e-1'])assert.equal(matchDecimal(v,'12.050','en'),false,v);
  assert.equal(makeDecimalChallenge(()=>0),'-0.00');
  assert.equal(makeDecimalChallenge(()=>.999),'999.9999');
});
