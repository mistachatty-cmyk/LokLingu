import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Router} from 'wouter';
import assert from 'node:assert/strict';
const data=new Map([['lok-lingu-lang','es']]);
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),get length(){return data.size},key:i=>[...data.keys()][i]??null};
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try{
 const {buildDailyDeck,summarizeDeck,gradeDailyCard}=await server.ssrLoadModule('/src/lib/daily-deck.ts');
 const {FALLBACK_WORDS,FALLBACK_LANGUAGES}=await server.ssrLoadModule('/src/lib/offline-data.ts');
 const now=Date.now();
 const note=(word,box,old=true,lang='es')=>({word,lang,firstSeen:now-(old?40:0)*86400000,lastSeen:now-(old?40:0)*86400000,notes:'',starred:false,attempts:4,correctCount:box,box});
 const notes=[note('cabeza',0),note('ojo',4),note('oreja',2,false),note('TONGUE',0),note('cabeza',0,true,'fr'),null,{...note('nariz',0),attempts:-1}];
 const due=buildDailyDeck('es','body_parts','due',10,notes);
 assert.deepEqual(due.map(c=>c.word),['cabeza','ojo']);
 assert.ok(due.every(c=>c.kind==='due'));
 const fresh=buildDailyDeck('es','body_parts','new',20,notes);
 assert.equal(fresh.length,20);
 assert.ok(fresh.every(c=>c.kind==='new'&&!['cabeza','ojo','oreja'].includes(c.word)));
 const balanced=buildDailyDeck('es','body_parts','mixed',5,notes);
 assert.deepEqual(balanced.slice(0,2).map(c=>c.word),['cabeza','ojo']);
 assert.deepEqual(balanced.map(c=>c.kind),['due','due','new','new','new']);
 const mastered=FALLBACK_WORDS.es.body_parts.map(w=>note(w.word,4,false));
 assert.equal(buildDailyDeck('es','body_parts','due',10,mastered).length,0);
 assert.equal(buildDailyDeck('es','body_parts','new',10,mastered).length,0);
 assert.ok(buildDailyDeck('es','body_parts','mixed',10,mastered).every(c=>c.kind==='familiar'));
 for(const lang of FALLBACK_LANGUAGES){
   for(const size of [5,10,20]){
     const deck=buildDailyDeck(lang.code,'all','mixed',size,[]);
     assert.equal(deck.length,size);
     assert.ok(deck.every(c=>c.kind==='new'&&c.category!=='numbers'&&FALLBACK_WORDS[lang.code][c.category].some(w=>w.word===c.word)));
     assert.equal(new Set(deck.map(c=>c.word.normalize('NFC').toLowerCase())).size,size);
     assert.ok(new Set(deck.map(c=>c.category)).size>=5);
   }
 }
 assert.deepEqual(buildDailyDeck('es','numbers','mixed',10,[]),[]);
 assert.deepEqual(buildDailyDeck('__proto__','all','mixed',10,[]),[]);
 assert.deepEqual(buildDailyDeck('es','constructor','mixed',10,[]),[]);
 assert.deepEqual(buildDailyDeck('es','all','mixed',99,[]),[]);
 const result=summarizeDeck([{card:balanced[0],outcome:'correct'},{card:balanced[1],outcome:'incorrect'},{card:balanced[2],outcome:'revealed'}]);
 assert.equal(result.correct,1);assert.equal(result.attempted,2);assert.equal(result.revealed,1);
 assert.deepEqual(result.retry,[balanced[1],balanced[2]]);
 const journal=await server.ssrLoadModule('/src/lib/journal.ts');
 const selected=fresh[0];
 assert.equal(journal.getWordNote('es',selected.word),null);
 assert.equal(gradeDailyCard('es',selected,null).result.outcome,'revealed');
 assert.equal(gradeDailyCard('es',selected,'   '),null);
 assert.equal(journal.getWordNote('es',selected.word),null);
 assert.deepEqual(gradeDailyCard('es',selected,selected.word),{result:{card:selected,outcome:'correct'},saved:true});
 assert.equal(journal.getWordNote('es',selected.word).attempts,1);
 assert.equal(journal.getWordNote('es',selected.word).box,1);
 assert.equal(gradeDailyCard('es',selected,'definitely not the answer').result.outcome,'incorrect');
 assert.equal(journal.getWordNote('es',selected.word).attempts,2);
 assert.equal(journal.getWordNote('es',selected.word).box,0);
 assert.ok(buildDailyDeck('es','body_parts','due',10,journal.getAllNotes()).some(c=>c.word===selected.word));
 data.delete('lok-lingu-word-notes');
 const {default:Deck}=await server.ssrLoadModule('/src/pages/daily-deck.tsx');
 const markup=renderToStaticMarkup(React.createElement(Router,{ssrPath:'/study/deck'},React.createElement(Deck)));
 for(const label of ['Daily Deck','Build your deck','Balanced','Due only','New only','5 words','10 words','20 words','10 words ready','Start focused practice','Open Number Lab instead','Spanish','All vocabulary topics','No daily lockout'])assert.ok(markup.includes(label),label);
 console.log('PASS: Daily Deck due priority, selective filtering, deduplication, all 17 languages, bounded sizes, retry summary, persisted grading, unscored reveal and setup render.');
}finally{await server.close();}
