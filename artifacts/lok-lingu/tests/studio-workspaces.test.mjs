import test from 'node:test';
import assert from 'node:assert/strict';
import {studioProgress,readStudioGoal,writeStudioGoal} from '../src/lib/studio-goal.ts';
import {parseWorkspaces,applyWorkspace,saveWorkspaces,readWorkspaces} from '../src/lib/workspaces.ts';
import {missionDialogue,DIALOGUE_LANGUAGES} from '../src/data/mission-dialogues.ts';
import {MISSIONS} from '../src/lib/phrase-missions.ts';
test('Studio targets cap the meter and do not change correct counts',()=>{assert.deepEqual(studioProgress(12,10),{count:12,remaining:0,percentage:100,complete:true});assert.equal(studioProgress(3,5).percentage,60);assert.equal(studioProgress(NaN,10).count,0);});
test('workspaces validate, save, clear stale launch overrides and keep the other experience',()=>{
 const data=new Map([['lok-lingu-custom-set-id','old'],['lok-lingu-custom-order','shuffle'],['lok-lingu-count-start','40'],['lok-lingu-draw-experience','classic']]);
 const prev=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}});
 try{const w={id:'test',name:'Morning',language:'es',category:'verbs',mode:'voice',experience:'enhanced',goal:5,translation:false};assert.deepEqual(parseWorkspaces(JSON.stringify([w,w,{...w,id:'x',language:'nope'}])),[w]);assert.equal(saveWorkspaces([w]),true);assert.deepEqual(readWorkspaces(),[w]);assert.equal(applyWorkspace(w),true);assert.equal(data.get('lok-lingu-voice-experience'),'enhanced');assert.equal(data.get('lok-lingu-draw-experience'),'classic');assert.equal(data.get('lok-lingu-show-translation'),'false');for(const k of ['lok-lingu-custom-set-id','lok-lingu-custom-order','lok-lingu-count-start'])assert.equal(data.has(k),false);assert.equal(readStudioGoal('voice'),5);assert.equal(readStudioGoal('draw'),10);assert.equal(writeStudioGoal('draw',20),true);assert.equal(readStudioGoal('draw'),20);}finally{if(prev)Object.defineProperty(globalThis,'localStorage',prev);else delete globalThis.localStorage;}
});
test('every guided prompt has an authored dialogue in the seven marked languages only',()=>{let n=0;for(const mission of MISSIONS)for(const p of mission.prompts){for(const lang of DIALOGUE_LANGUAGES){const d=missionDialogue(p.phrase,lang);assert.ok(d?.word&&d.english,p.phrase+':'+lang);n++;}assert.equal(missionDialogue(p.phrase,'ar'),undefined);}assert.equal(n,168);});
test('release publication leaves the source candidate immutable',async()=>{
 const {publicationManifest}=await import('../src/lib/release-publication.ts');
 const feed={schemaVersion:1,appId:'loklingu',appName:'LokLingu',revision:11,buildId:'test',releases:[{id:'test',date:'2026-12-04',status:'candidate',title:'test',summary:'candidate',items:[]}]};
 assert.equal(publicationManifest(feed,false),feed);
 assert.equal(publicationManifest(feed,true).releases[0].status,'published');
 assert.equal(feed.releases[0].status,'candidate');
});
