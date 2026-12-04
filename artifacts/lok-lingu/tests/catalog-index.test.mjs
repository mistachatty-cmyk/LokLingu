import test from 'node:test';
import assert from 'node:assert/strict';
import {FALLBACK_WORDS} from '../src/lib/offline-data.ts';
import {FALLBACK_LANGUAGES, catalogWordCount, catalogLanguageTotal, normalizeLanguagesData} from '../src/lib/catalog-metadata.ts';
import {CATALOG_COUNTS} from '../src/data/catalog-index.ts';
import {getLifetimeWords, incrementLifetimeWords} from '../src/lib/local-progress.ts';
import {onboardingComplete,setOnboardingComplete} from '../src/lib/onboarding-status.ts';

test('generated lightweight catalog index exactly matches every active list and category order',()=>{
  const expected=Object.fromEntries(Object.entries(FALLBACK_WORDS).map(([l,c])=>[l,Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.length]))]));
  assert.deepEqual(CATALOG_COUNTS,expected);
  assert.equal(Object.keys(CATALOG_COUNTS).length,17);
  let total=0;const distinct=new Set();
  for(const lang of FALLBACK_LANGUAGES){
    assert.deepEqual(lang.categories,Object.keys(FALLBACK_WORDS[lang.code]));
    const n=Object.values(FALLBACK_WORDS[lang.code]).reduce((s,v)=>s+v.length,0);
    assert.equal(catalogLanguageTotal(lang.code),n);total+=n;for(const entries of Object.values(FALLBACK_WORDS[lang.code])) for(const entry of entries) distinct.add(lang.code+':'+entry.word.normalize('NFC').toLowerCase());
    for(const c of lang.categories)assert.equal(catalogWordCount(lang.code,c),FALLBACK_WORDS[lang.code][c].length);
    for(const [c,min] of [['verbs',95],['adjectives',69],['house',83],['school',57],['travel',71],['work',63],['body_parts',56],['animals',66],['nature',55],['vegetables',57],['technology',56],['food',57],['time',50],['family',37],['weather',42],['drinks',42],['clothing',50],['emotions',43],['sports',47]])assert.ok(catalogWordCount(lang.code,c)>=min,lang.code+':'+c);
  }
  assert.ok(total>=25000);assert.ok(distinct.size>=25000);
  assert.equal(catalogWordCount('__proto__','constructor'),0);
  assert.equal(catalogWordCount('es','constructor'),0);
  assert.equal(catalogLanguageTotal('missing'),0);
  assert.deepEqual(normalizeLanguagesData([]),FALLBACK_LANGUAGES);
});
test('lightweight onboarding and lifetime readers preserve existing storage keys and tolerate denial',()=>{
  const store=new Map([['lok-lingu-lifetime-es','23'],['lok-lingu-lifetime-tokens','900'],['lok-lingu-onboarding-seen','true']]);
  const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{get length(){return store.size;},key:i=>[...store.keys()][i],getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}});
  try{
    assert.equal(onboardingComplete(),true);
    assert.deepEqual(getLifetimeWords(),{es:23});
    incrementLifetimeWords('es',2);incrementLifetimeWords('ja',1);
    assert.deepEqual(getLifetimeWords(),{es:25,ja:1});
    store.delete('lok-lingu-onboarding-seen');assert.equal(onboardingComplete(),false);
    setOnboardingComplete();assert.equal(store.get('lok-lingu-onboarding-seen'),'true');
    Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('storage denied')}});
    assert.deepEqual(getLifetimeWords(),{});assert.equal(onboardingComplete(),false);
    assert.doesNotThrow(setOnboardingComplete);
  }finally{
    if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;
  }
});
