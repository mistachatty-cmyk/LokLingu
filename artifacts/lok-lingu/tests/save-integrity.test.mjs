import test from 'node:test';
import assert from 'node:assert/strict';
import {applySave,inspectSave,previewSaveFile,exportSave,snapshot,RECOVERY_KEY,MAX_SAVE_BYTES} from '../src/lib/save-state.ts';
const save=state=>({app:'lok-lingu',version:1,exportedAt:'2026-12-04',state});
test('partial reads cannot cause a misleading export or replace existing data',()=>{
 const map=new Map([['lok-lingu-a','A'],['lok-lingu-b','B']]);
 globalThis.localStorage={get length(){return map.size},key:i=>[...map.keys()][i],getItem:k=>{if(k==='lok-lingu-b')throw Error('blocked');return map.get(k)??null},setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 assert.deepEqual(snapshot(),{});assert.throws(()=>exportSave());
 assert.equal(applySave(save({'lok-lingu-a':'new'})).ok,false);
 assert.equal(map.get('lok-lingu-a'),'A');assert.equal(map.get('lok-lingu-b'),'B');assert.equal(map.has(RECOVERY_KEY),false);
});
test('preview cannot mutate storage, rejects oversized files before reading and sanitizes extra fields',async()=>{
 let writes=0;globalThis.localStorage={setItem:()=>writes++};
 const preview=await previewSaveFile(new File([JSON.stringify({...save({'lok-lingu-username':'Learner'}),unknown:'ignored'})],'test.json'));
 assert.equal(preview.ok,true);assert.equal(preview.keys,1);assert.match(preview.summary,/Learner/);assert.equal('unknown' in preview.save,false);assert.equal(writes,0);
 assert.equal((await previewSaveFile({size:MAX_SAVE_BYTES+1,text:()=>{throw Error('must not read')}})).ok,false);
 assert.equal(inspectSave(save({'gsix.loklingu.guest-playtime.v1':'true'})).ok,false);
});
