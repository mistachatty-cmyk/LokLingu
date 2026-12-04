import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Router} from 'wouter';
import assert from 'node:assert/strict';
const data=new Map([['lok-lingu-lang','es']]);
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),get length(){return data.size},key:i=>[...data.keys()][i]??null};
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try{
 const {MISSIONS,buildMission,parseMissionRecords,saveMission,readMissionRecords,MISSION_STORAGE}=await server.ssrLoadModule('/src/lib/phrase-missions.ts');
 const {getPhraseDeck}=await server.ssrLoadModule('/src/lib/phrasebook.ts');
 const {FALLBACK_LANGUAGES}=await server.ssrLoadModule('/src/lib/catalog-metadata.ts');
 assert.equal(MISSIONS.length,8);
 let total=0;
 for(const lang of FALLBACK_LANGUAGES)for(const mission of MISSIONS){
   const turns=buildMission(lang.code,mission.id,()=>0.42);
   const deck=getPhraseDeck(lang.code,mission.id);
   assert.equal(turns.length,3,lang.code+':'+mission.id);
   for(const [i,t] of turns.entries()){
     assert.equal(t.correct.id,mission.prompts[i].phrase);
     assert.equal(t.options.length,3);
     assert.equal(new Set(t.options.map(o=>o.word)).size,3);
     assert.equal(t.options.filter(o=>o.id===t.correct.id).length,1);
     assert.ok(t.line&&t.hint);
     for(const o of t.options)assert.ok(deck.some(d=>d.id===o.id&&d.word===o.word&&d.meaning===o.meaning));
     total++;
   }
 }
 assert.equal(total,408);
 assert.deepEqual(buildMission('__proto__','hotel'),[]);
 assert.deepEqual(buildMission('es','unknown'),[]);
 assert.deepEqual(parseMissionRecords('{'),{});
 assert.deepEqual(parseMissionRecords(JSON.stringify({'es:hotel':{completed:2,best:1},'xx:hotel':{completed:2,best:3},'es:help':{completed:2,best:9},'es:work':{completed:-1,best:3},'es:hotel:no':{completed:1,best:3}})),{'es:hotel':{completed:2,best:1}});
 assert.deepEqual(saveMission('es','hotel',2),{record:{completed:1,best:2},saved:true});
 assert.deepEqual(saveMission('es','hotel',1),{record:{completed:2,best:2},saved:true});
 assert.deepEqual(saveMission('ja','hotel',3),{record:{completed:1,best:3},saved:true});
 assert.equal(saveMission('es','hotel',NaN).saved,false);
 assert.equal(saveMission('__proto__','hotel',3).saved,false);
 assert.deepEqual(readMissionRecords(),{'es:hotel':{completed:2,best:2},'ja:hotel':{completed:1,best:3}});
 assert.equal(data.has('lok-lingu-word-notes'),false);
 const {snapshot}=await server.ssrLoadModule('/src/lib/save-state.ts');
 assert.ok(snapshot()[MISSION_STORAGE]);
 const {default:Page}=await server.ssrLoadModule('/src/pages/phrase-missions.tsx');
 const markup=renderToStaticMarkup(React.createElement(Router,{ssrPath:'/phrases/missions'},React.createElement(Page)));
 for(const label of ['Conversation Missions','Mission passport','1/8 completed','Spanish','Find your voice','The next departure','A table for tea','A productive meeting','The perfect fit','Room for the night','A helping hand','A new friend','Native-language review pending','Recognition does not raise written mastery'])assert.ok(markup.includes(label),label);
 const {MissionBackdrop}=await server.ssrLoadModule('/src/components/mission-backdrop.tsx');
 for(const [scene,sign] of [['hotel','LOBBY'],['office','OFFICE'],['shop','CLOTHES']]){
   const art=renderToStaticMarkup(React.createElement(MissionBackdrop,{scene,label:scene+' pixel room',reaction:'happy'}));
   assert.ok(art.includes(sign)&&art.includes('crispEdges')&&art.includes(scene+' pixel room'));
 }
 console.log('PASS: 408 multilingual mission turns, grounded response choices, independent passport storage, backup inclusion, three pixel scenes and mission selection render.');
}finally{await server.close();}
