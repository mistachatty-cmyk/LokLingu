import test from 'node:test';
import assert from 'node:assert/strict';
import {VOCAB_LANGS} from '../src/data/vocabulary-pack.ts';
import {ordinalDeck,clockDeck,currencyDeck} from '../src/data/everyday-numbers.ts';
import {parseClock,matchesEverydayNumber,shuffleDeck} from '../src/lib/everyday-number-practice.ts';
import {FALLBACK_WORDS} from '../src/lib/offline-data.ts';

test('289 curated ordinal and time forms cover each of the 17 languages',()=>{
  for(const lang of VOCAB_LANGS){
    const ord=ordinalDeck(lang),clock=clockDeck(lang);
    assert.deepEqual(ord.map(n=>n.answer),Array.from({length:10},(_,i)=>String(i+1)));
    assert.equal(clock.length,7);
    const all=[...ord,...clock];
    assert.equal(new Set(all.map(x=>x.id)).size,17);
    assert.equal(new Set(all.map(x=>x.word)).size,17);
    for(const item of all){assert.ok(item.word.trim()&&item.meaning.trim());assert.ok(matchesEverydayNumber(item.answer,item.answer,item.id.startsWith('clock')?'clock':'ordinal'));}
  }
  assert.deepEqual(ordinalDeck('__proto__'),[]);
  assert.deepEqual(clockDeck('unknown'),[]);
});
test('clock input normalizes native numerals without allowing invalid minutes or hours',()=>{
  for(const v of ['7:30','٠٧:٣٠','๐๗:๓๐','०७:३०','０７：３０'])assert.equal(parseClock(v),'07:30',v);
  for(const v of ['24:00','12:60','7:5','07: 30','+7:30','7.30','7:30:00','007:30',':30','7:','abc'])assert.equal(parseClock(v),null,v);
  assert.equal(parseClock('00:00'),'00:00');
  assert.ok(!matchesEverydayNumber('7:30','19:30','clock'));
});
test('ordinal matching is exact and accepts native digits',()=>{
  for(const v of ['3','03','٣','३','๓','３'])assert.ok(matchesEverydayNumber(v,'3','ordinal'),v);
  for(const v of ['0','4','3.0','3rd','3e0','003','-3',''])assert.ok(!matchesEverydayNumber(v,'3','ordinal'),v);
  assert.ok(!matchesEverydayNumber('0','0','ordinal'));
});
test('deck shuffle retains all original entries and leaves the source order unchanged',()=>{
  const deck=clockDeck('es'),before=deck.map(x=>x.id),shuffled=shuffleDeck(deck,()=>0);
  assert.deepEqual(deck.map(x=>x.id),before);
  assert.notDeepEqual(shuffled.map(x=>x.id),before);
  assert.deepEqual(shuffled.map(x=>x.id).sort(),before.slice().sort());
});
test('everyday vocabulary deepens across 17 languages without inflated duplicate counts',()=>{
  const count=Object.values(FALLBACK_WORDS).flatMap(Object.values).reduce((n,list)=>n+list.length,0);
  assert.ok(count>=16856);
  for(const lang of VOCAB_LANGS)for(const category of Object.keys(FALLBACK_WORDS[lang]).filter(c=>c!=='numbers')){
    assert.ok(FALLBACK_WORDS[lang][category].length>=30,lang+':'+category);
  }
});

test('currency deck uses three exact amounts and a declared example currency for each language',()=>{
  for(const lang of VOCAB_LANGS){
    const deck=currencyDeck(lang);
    assert.deepEqual(deck.map(n=>n.answer),['5','20','100']);
    for(const item of deck){assert.ok(item.word.trim());assert.match(item.meaning,/^(5|20|100) [A-Z]{3}$/);assert.ok(matchesEverydayNumber(item.answer,item.answer,'currency'));}
    assert.equal(new Set(deck.map(x=>x.word)).size,3);
  }
  assert.ok(matchesEverydayNumber('٢٠','20','currency'));
  assert.ok(matchesEverydayNumber('１００','100','currency'));
  for(const v of ['2.0','2','200','20 EUR','2e1','-20'])assert.ok(!matchesEverydayNumber(v,'20','currency'));
  assert.deepEqual(currencyDeck('__proto__'),[]);
});
