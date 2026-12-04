import test from 'node:test';
import assert from 'node:assert/strict';
import { FALLBACK_WORDS, FALLBACK_LANGUAGES, normalizeLanguagesData, mergeWordLists, getVocabularyReadingHint } from '../src/lib/offline-data.ts';
import { VOCAB_LANGS, VOCAB_ROWS } from '../src/data/vocabulary-pack.ts';
import { VOCAB_ROWS_02 } from '../src/data/vocabulary-pack-02.ts';
import { VOCAB_ROWS_03 } from '../src/data/vocabulary-pack-03.ts';
import { VOCAB_ROWS_12 } from '../src/data/vocabulary-pack-12.ts';
import { VOCAB_ROWS_11 } from '../src/data/vocabulary-pack-11.ts';
import { VOCAB_ROWS_10 } from '../src/data/vocabulary-pack-10.ts';
import { VOCAB_ROWS_09 } from '../src/data/vocabulary-pack-09.ts';
import { VOCAB_ROWS_08 } from '../src/data/vocabulary-pack-08.ts';
import { VOCAB_ROWS_07 } from '../src/data/vocabulary-pack-07.ts';
import { VOCAB_ROWS_06 } from '../src/data/vocabulary-pack-06.ts';
import { VOCAB_ROWS_05 } from '../src/data/vocabulary-pack-05.ts';
import { VOCAB_ROWS_04 } from '../src/data/vocabulary-pack-04.ts';
import { PHRASE_VOCAB_ROWS, PHRASE_VOCAB_ROWS_02 } from '../src/data/practical-phrases.ts';
import { READING_ROWS, READING_LANGS } from '../src/data/vocabulary-readings.ts';
import { vocabularySearchMatches } from '../src/lib/vocabulary-search.ts';
import { matchTypedAnswer } from '../src/lib/speech-utils.ts';
import { LOCALE_ROWS } from '../src/data/locale-vocabulary.ts';
import { generateNumber, cardinalLimit, parseCountingNumber, supportsInfiniteCounting, matchesSpokenNumber, shiftCountingNumber } from '../src/lib/number-words.ts';
import { CATEGORIES } from '../src/lib/categories.ts';

test('all 17 languages have all 24 categories, valid native-form entries and stable indexes',()=>{
  assert.equal(FALLBACK_LANGUAGES.length,17);
  assert.equal(CATEGORIES.length,24);
  let count=0;
  for(const {code,categories} of FALLBACK_LANGUAGES){
    assert.deepEqual(new Set(categories),new Set(CATEGORIES.map(c=>c.id)));
    for(const category of categories){
      const entries=FALLBACK_WORDS[code][category];
      assert.ok(entries.length>=20,`${code}:${category}`);
      entries.forEach((e,i)=>{
        assert.ok(e.word.trim()&&e.translation.trim(),`${code}:${category}:${i}`);
        assert.equal(e.index,i);
        assert.doesNotMatch(e.word,/undefined|NaN/);
      });
      count+=entries.length;
    }
  }
  assert.ok(count>=13000);
  for(const row of [...VOCAB_ROWS,...LOCALE_ROWS,...VOCAB_ROWS_02,...VOCAB_ROWS_03,...VOCAB_ROWS_04,...VOCAB_ROWS_05,...VOCAB_ROWS_06,...VOCAB_ROWS_07,...VOCAB_ROWS_08,...VOCAB_ROWS_09,...VOCAB_ROWS_10,...VOCAB_ROWS_11,...VOCAB_ROWS_12,...PHRASE_VOCAB_ROWS,...PHRASE_VOCAB_ROWS_02])assert.equal(row.split('|').length,2+VOCAB_LANGS.length);
});
test('old/malformed API responses cannot hide local categories or words',()=>{
  for(const remote of [[],null,'<!doctype html>',{languages:[{code:'es',name:'Spanish',categories:['numbers']}]}]){
    const merged=normalizeLanguagesData(remote);
    assert.equal(merged.length,17);assert.equal(merged.find(l=>l.code==='es').categories.length,24);
  }
  const local=FALLBACK_WORDS.es.body_parts;
  assert.deepEqual(mergeWordLists(local,'<!doctype html>'),local);
  const merged=mergeWordLists(local,[null,{}, {word:'CABEZA',translation:'head'}, {word:'omóplato',translation:'shoulder blade'}]);
  assert.equal(merged.length,local.length+1);assert.equal(merged.at(-1).word,'omóplato');
});
test('exact spellout at linguistic boundaries across all languages',()=>{
  const fixtures=[
    ['es',21000,'veintiún mil'],['es',1000000,'un millón'],['es',1000000000,'mil millones'],
    ['fr',80000,'quatre-vingt mille'],['fr',200000,'deux cent mille'],['fr',1000000000,'un milliard'],
    ['it',180,'centottanta'],['de',1000000,'eine Million'],['nl',1000000,'een miljoen'],
    ['sv',1000000,'en miljon'],['pt',1000000,'um milhão'],['tr',1000000,'bir milyon'],
    ['ru',22000,'двадцать две тысячи'],['pl',22000,'dwadzieścia dwa tysiące'],
    ['ar',11000,'أحد عشر ألف'],['hi',100000,'एक लाख'],['hi',10000000,'एक करोड़'],
    ['zh',10001,'一万零一'],['zh',101,'一百零一'],['zh',100000001,'一亿零一'],
    ['ja',100000000,'一億'],['ko',100000000,'일억'],['th',10000,'หนึ่งหมื่น'],
    ['th',1000000,'หนึ่งล้าน'],['vi',1001,'một nghìn không trăm linh một'],
    ['vi',1000000000,'một tỷ']
  ];
  for(const [language,n,word] of fixtures)assert.equal(generateNumber(n,language)?.word,word,`${language} ${n}`);
  assert.equal(generateNumber(300,'ja').pronunciation,'sanbyaku');
  assert.equal(generateNumber(8000,'ja').pronunciation,'hassen');
});
test('every supported generator handles small values and high-scale transitions without malformed output',()=>{
  for(const l of [...VOCAB_LANGS,'en']){
    const limit=BigInt(cardinalLimit(l));const seen=new Set();
    for(let n=0;n<2500;n++){
      const result=generateNumber(n,l);
      assert.equal(result.reading,'cardinal');assert.equal(result.decimal,String(n));
      assert.ok(result.word.trim());assert.doesNotMatch(result.word,/undefined|NaN/);
      assert.ok(!seen.has(result.word),`duplicate number ${l} ${n}: ${result.word}`);seen.add(result.word);
    }
    for(const n of [9999n,10000n,10001n,999999n,1000000n,1000001n,999999999n,1000000000n,limit-1n,limit,limit+1n,10n**90n+42n]){
      const result=generateNumber(n,l);assert.equal(result.decimal,n.toString());
      assert.equal(result.reading,n>limit?'digits':'cardinal');assert.ok(result.word.trim());assert.doesNotMatch(result.word,/undefined|NaN/);
      assert.notEqual(result.word,generateNumber(n+1n,l).word,`${l} ${n}`);
    }
  }
});
test('arbitrary-size counters never wrap, round or substitute a seed word',()=>{
  const n=10n**100n-1n;
  const before=generateNumber(n,'es'),after=generateNumber(n+1n,'es');
  assert.equal(before.word.split(' ').length,100);
  assert.equal(after.word.split(' ').length,101);
  assert.equal(after.decimal,(n+1n).toString());
  assert.equal(after.reading,'digits');
  assert.equal(generateNumber('000123','en').decimal,'123');
  for(const v of [-1,NaN,Infinity,1.5,Number.MAX_SAFE_INTEGER+1,'1.5','-1','1e3','','0x10'])assert.equal(parseCountingNumber(v),null);
  for(const l of ['xx','__proto__','toString','constructor']){
    assert.equal(supportsInfiniteCounting(l),false);assert.equal(generateNumber(1,l),null);
  }
});
test('recognizer numeric alternatives match only the exact full integer, with locale-aware grouping',()=>{
  assert.ok(matchesSpokenNumber('1000000000000000000001','1000000000000000000001','en'));
  assert.ok(matchesSpokenNumber('1,234','1234','en'));
  assert.ok(matchesSpokenNumber('1.234','1234','de'));
  assert.equal(matchesSpokenNumber('1.234','1234','en'),false);
  for(const v of ['1,23','1234.1','123','1234 apples','-1234','12 34'])assert.equal(matchesSpokenNumber(v,'1234','en'),false);
});

test('native decimal keyboards work with arbitrary precision without accepting fractions or other symbols',()=>{
  for(const s of ['１２３','١٢٣','۱۲۳','१२३','๑๒๓']) {
    assert.equal(parseCountingNumber(s),123n);
    assert.equal(generateNumber(s,'es').decimal,'123');
    assert.ok(matchesSpokenNumber(s,'123','ar'));
  }
  for(const s of ['１２.３','١٢٫٣','١٢٬٣','①','²','四','١e٣','-١','+١','١ ٢'])assert.equal(parseCountingNumber(s),null);
  assert.equal(parseCountingNumber('٩'.repeat(100)),10n**100n-1n);
});
test('place value exploration uses exact integer arithmetic and refuses underflow',()=>{
  const n=10n**100n-5n;
  assert.equal(shiftCountingNumber(n,1000n,1),n+1000n);
  assert.equal(shiftCountingNumber(n,1000n,-1),n-1000n);
  assert.equal(shiftCountingNumber(5n,10n,-1),null);
  assert.equal(shiftCountingNumber(5n,0n,1),null);
});
test('display-only reading guides and accent tolerant search do not relax practice scoring',()=>{
  assert.equal(READING_ROWS.filter(r=>r.startsWith('verbs|')).length,36);
  for(const row of READING_ROWS){
    const [category,meaning,...hints]=row.split('|');
    assert.equal(hints.length,READING_LANGS.length);
    READING_LANGS.forEach((lang,i)=>{
      const target=FALLBACK_WORDS[lang][category].find(w=>w.translation===meaning);
      assert.equal(getVocabularyReadingHint(lang,target.word),hints[i]);
      assert.ok(vocabularySearchMatches({...target,readingHint:hints[i]},hints[i]));
      assert.equal(target.pronunciation,undefined);
      assert.equal(matchTypedAnswer(hints[i],target.word),false);
    });
  }
  assert.ok(vocabularySearchMatches({word:'éclair',translation:'lightning'},'eclair'));
  assert.ok(vocabularySearchMatches({word:'coração',translation:'heart'},'coracao'));
  assert.ok(vocabularySearchMatches({word:'山',translation:'mountain',readingHint:'shān'},'shan'));
  assert.equal(vocabularySearchMatches({word:'किताब',translation:'book'},'कताब'),false);
  assert.equal(matchTypedAnswer('eclair','éclair'),false);
});

test('new everyday pack reaches at least 29 entries across six focus topics for all languages',()=>{
  assert.equal(VOCAB_ROWS_03.length,60);
  for(const category of ['body_parts','house','travel','school','weather','technology'])for(const language of VOCAB_LANGS)assert.ok(FALLBACK_WORDS[language][category].length>=29,language+':'+category);
  assert.ok(Object.values(FALLBACK_WORDS).flatMap(Object.values).reduce((n,list)=>n+list.length,0)>=14126);
});
