import test from 'node:test';
import assert from 'node:assert/strict';
import { matchWord, matchTypedAnswer } from '../src/lib/speech-utils.ts';
import { applySave, RECOVERY_KEY } from '../src/lib/save-state.ts';
import { getExperience, setExperience } from '../src/lib/experience.ts';
import { ADVENTURES } from '../src/data/adventures.ts';

function storage(initial = {}, failKey = undefined) {
  const map = new Map(Object.entries(initial));
  globalThis.localStorage = {
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(key) { return map.get(key) ?? null; },
    setItem(key, value) { if (key === failKey) throw new Error('quota exceeded'); map.set(key, String(value)); },
    removeItem(key) { map.delete(key); },
  };
  return map;
}
test('no substring, partial or fuzzy answer rewards', () => {
  for (const [heard, expected] of [['casa','asa'],['cat','car'],['goodbye','good'],['thank very you','thank you'],['dos','doce'],['नमसत','नमस्ते'],['你好世界','你好']]) {
    assert.equal(matchWord(heard, expected), false, `${heard} ≠ ${expected}`);
  }
});
test('normalization preserves accents and joining marks, accepts canonical equivalents', () => {
  assert.equal(matchTypedAnswer('  CAFE\u0301! ','café'),true);
  assert.equal(matchTypedAnswer('cafe','café'),false);
  assert.equal(matchWord('नमस्ते','नमस्ते'),true);
  assert.equal(matchWord('ありがとう','ありがとう'),true);
  assert.equal(matchWord('konnichiwa','こんにちは',['konnichiwa']),true);
  assert.equal(matchWord('konnichiwa','こんにちは',['konnichiwa'],'strict'),false);
  assert.equal(matchWord('vingt deux','vingt-deux',[],'loose'),true);
  assert.equal(matchTypedAnswer('konnichiwa','こんにちは'),false);
});
test('failed import restores previous progress and preserves unrelated data', () => {
  const map=storage({'lok-lingu-progress':'999','other-app':'safe'},'lok-lingu-new');
  const result=applySave({app:'lok-lingu',version:1,state:{'lok-lingu-progress':'10','lok-lingu-new':'x'}});
  assert.equal(result.ok,false);
  assert.equal(map.get('lok-lingu-progress'),'999');
  assert.equal(map.get('other-app'),'safe');
  assert.equal(JSON.parse(map.get(RECOVERY_KEY)).state['lok-lingu-progress'],'999');
});
test('backup failure refuses import without mutation', () => {
  const map=storage({'lok-lingu-progress':'999'},RECOVERY_KEY);
  assert.equal(applySave({app:'lok-lingu',version:1,state:{'lok-lingu-progress':'0'}}).ok,false);
  assert.equal(map.get('lok-lingu-progress'),'999');
});
test('invalid and mixed namespace saves do not mutate existing progress', () => {
  const map=storage({'lok-lingu-progress':'999','other-app':'safe'});
  for(const blob of [{app:'lok-lingu',version:1,state:{'lok-lingu-progress':3}},{app:'lok-lingu',version:1,state:{'lok-lingu-progress':'3','other-app':'bad'}},{app:'lok-lingu',version:0,state:{'lok-lingu-progress':'3'}}]) {
    assert.equal(applySave(blob).ok,false);
    assert.equal(map.get('lok-lingu-progress'),'999');
  }
});
test('valid restore replaces only app keys and makes recovery copy', () => {
  const map=storage({'lok-lingu-progress':'999','lok-lingu-old':'old','other-app':'safe'});
  assert.equal(applySave({app:'lok-lingu',version:1,state:{'lok-lingu-progress':'3'}}).ok,true);
  assert.equal(map.get('lok-lingu-progress'),'3');
  assert.equal(map.has('lok-lingu-old'),false);
  assert.equal(map.get('other-app'),'safe');
  assert.equal(JSON.parse(map.get(RECOVERY_KEY)).state['lok-lingu-old'],'old');
});
test('Classic defaults and independent Studio preferences persist', () => {
  storage();
  assert.equal(getExperience('voice'),'classic');
  assert.equal(getExperience('draw'),'classic');
  setExperience('voice','enhanced');
  assert.equal(getExperience('voice'),'enhanced');
  assert.equal(getExperience('draw'),'classic');
  setExperience('draw','enhanced'); setExperience('voice','classic');
  assert.equal(getExperience('draw'),'enhanced');
  assert.equal(getExperience('voice'),'classic');
});
test('adventure catalog contains distinct, nonempty playable turns', () => {
  assert.equal(ADVENTURES.length,8);
  assert.equal(new Set(ADVENTURES.map(a=>a.id)).size,8);
  assert.equal(new Set(ADVENTURES.map(a=>a.scene)).size,8);
  assert.equal(ADVENTURES.flatMap(a=>a.turns).length,24);
  for(const a of ADVENTURES) for(const t of a.turns){
    assert.ok(t.answer&&t.goal&&t.translation&&t.reply&&t.tip);
    assert.equal(new Set([t.answer,...t.choices]).size,3);
  }
});

import { WORLD_PATHS, turnsForPath } from '../src/data/world-paths.ts';
import { WORLD_KEY, LEGACY_WORLD_KEY, readPassport, completeVisit, savePassport } from '../src/lib/world-progress.ts';

test('all eight destinations have two substantive routes and distinct keepsakes', () => {
  const souvenirs = [];
  for (const a of ADVENTURES) {
    const paths = WORLD_PATHS[a.id];
    assert.equal(paths.length,2);
    assert.equal(new Set(paths.map(p=>p.id)).size,2);
    assert.notEqual(paths[0].turn.answer,paths[1].turn.answer);
    for (const p of paths) {
      const turns = turnsForPath(a,p);
      assert.equal(turns.length,a.turns.length+2);
      assert.ok(turns.includes(p.turn));
      assert.ok(p.ending && p.souvenir && p.turn.meaning && p.turn.tip && p.turn.reply);
      assert.equal(new Set([p.turn.answer,...p.turn.choices]).size,3);
      souvenirs.push(p.souvenir);
    }
  }
  assert.equal(new Set(souvenirs).size,16);
});
test('legacy world passport migration retains stars without invented souvenirs', () => {
  storage({[LEGACY_WORLD_KEY]:JSON.stringify({'cafe-es':3,'station-es':1,invalid:'5'})});
  const passport = readPassport();
  assert.equal(passport['cafe-es'].stars,3);
  assert.equal(passport['station-es'].visits,1);
  assert.deepEqual(passport['cafe-es'].paths,[]);
  assert.equal(passport.invalid,undefined);
});
test('route replays preserve best score, unique collection and earned immersion stamps', () => {
  storage();
  let p = completeVisit(readPassport(),'cafe-es','terrace',0,'guided',false);
  p = completeVisit(p,'cafe-es','terrace',3,'immersion',true);
  p = completeVisit(p,'cafe-es','takeaway',1,'immersion',false);
  assert.equal(p['cafe-es'].stars,3);
  assert.equal(p['cafe-es'].visits,3);
  assert.deepEqual(p['cafe-es'].paths,['terrace','takeaway']);
  assert.deepEqual(p['cafe-es'].immersionPaths,['takeaway']);
  assert.equal(savePassport(p),true);
  assert.deepEqual(readPassport()['cafe-es'],p['cafe-es']);
});
test('passport tolerates malformed entries and reports storage failure', () => {
  storage({[WORLD_KEY]:JSON.stringify({'cafe-es':{stars:99,paths:['terrace','terrace',42],visits:-1,immersionPaths:false},bad:null})},WORLD_KEY);
  const p = readPassport();
  assert.equal(p['cafe-es'].stars,3);
  assert.equal(p['cafe-es'].visits,1);
  assert.deepEqual(p['cafe-es'].paths,['terrace']);
  assert.deepEqual(p['cafe-es'].immersionPaths,[]);
  assert.equal(p.bad,undefined);
  assert.equal(savePassport(p),false);
});

import { WORLD_DISCOVERIES, DISCOVERY_KEY, discover, discoveryCount, readDiscoveries, saveDiscoveries } from '../src/data/world-discoveries.ts';
test('each scene has accessible, distinct and geographically bounded landmark content', () => {
  assert.equal(Object.keys(WORLD_DISCOVERIES).length,ADVENTURES.length);
  const words=new Set();
  for (const a of ADVENTURES) {
    const spots=WORLD_DISCOVERIES[a.id];
    assert.equal(spots.length,2);
    assert.equal(new Set(spots.map(s=>s.id)).size,spots.length);
    for(const s of spots) {
      assert.ok(s.x>=12 && s.x<=148 && s.y>=12 && s.y<=80);
      assert.ok(s.stop>=12&&s.stop<=148&&s.stop!==80);
      assert.equal(new Set([s.translation,...s.choices]).size,3);
      assert.ok(s.word&&s.object&&s.detail);
      words.add(a.lang+':'+s.word);
    }
  }
  assert.equal(words.size,16);
});
test('field discovery is idempotent, rejects unknown landmarks, persists separately from passport', () => {
  const existing=JSON.stringify({'cafe-es':3});
  const map=storage({[LEGACY_WORLD_KEY]:existing});
  let d=discover(readDiscoveries(),'cafe-es','machine');
  d=discover(d,'cafe-es','machine');
  d=discover(d,'cafe-es','bogus');
  d=discover(d,'__proto__','machine');
  assert.deepEqual(d['cafe-es'],['machine']);
  assert.equal(discoveryCount(d),1);
  assert.equal(saveDiscoveries(d),true);
  assert.deepEqual(readDiscoveries()['cafe-es'],['machine']);
  assert.equal(map.get(LEGACY_WORLD_KEY),existing);
});
test('field notebook validates imported storage and reports storage failure', () => {
  storage({[DISCOVERY_KEY]:JSON.stringify({'cafe-es':['cup','bogus','cup',8],nope:['magic'],'station-es':false})},DISCOVERY_KEY);
  const d=readDiscoveries();
  assert.deepEqual(d['cafe-es'],['cup']);
  assert.equal(d.nope,undefined);
  assert.equal(d['station-es'],undefined);
  assert.equal(saveDiscoveries(d),false);
  assert.equal(discoveryCount(d),1);
});
test('all authored typed answers accept their complete written form, not shortened fragments', () => {
  for(const a of ADVENTURES) for(const p of WORLD_PATHS[a.id]) for(const t of turnsForPath(a,p)){
    assert.equal(matchTypedAnswer(t.answer,t.answer),true);
    if(t.answer.split(' ').length>1) assert.equal(matchTypedAnswer(t.answer.split(' ')[0],t.answer),false);
  }
});

test('route choices lead to genuinely different second NPC exchanges and valid recap content', () => {
  for(const a of ADVENTURES) {
    const [one,two]=WORLD_PATHS[a.id];
    const routes=[one,two].map(p=>turnsForPath(a,p));
    const unique=routes.map(r=>r.filter(t=>!a.turns.includes(t)));
    assert.equal(unique[0].length,2);assert.equal(unique[1].length,2);
    assert.notEqual(unique[0][1].line,unique[1][1].line);
    assert.notEqual(unique[0][1].answer,unique[1][1].answer);
    for(const r of routes)for(const t of r){assert.ok(t.line&&t.meaning&&t.goal&&t.reply&&t.tip&&t.answer&&t.translation);assert.equal(new Set([t.answer,...t.choices]).size,3);}
  }
});
test('authored alternative words still require a full exact phrase',()=>{
  assert.equal(matchWord('Muchísimas gracias','Muchas gracias',['Muchísimas gracias']),true);
  assert.equal(matchWord('gracias','Muchas gracias',['Muchísimas gracias']),false);
  assert.equal(matchWord('merci mille fois','Merci beaucoup',['Merci mille fois']),true);
});
