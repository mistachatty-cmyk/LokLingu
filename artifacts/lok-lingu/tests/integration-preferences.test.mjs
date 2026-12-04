import test from 'node:test';
import assert from 'node:assert/strict';
import { readLocalProfile, localProfileId, writeLocalProfile } from '../src/lib/local-profile.ts';
import { guestPlaytimeEnabled, setGuestPlaytimeEnabled, PLAYTIME_PREF_KEY } from '../src/lib/lok/playtime-preference.ts';
import { snapshot } from '../src/lib/save-state.ts';
import { getLocalScores, getLocalUserStats, saveLocalScore } from '../src/lib/local-progress.ts';

function withStorage(fn){
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const m=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{get length(){return m.size},key:i=>[...m.keys()][i],getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)}});
 try{fn(m)}finally{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage;}
}
test('local aliases remain local, keep legacy ID, validate invalid storage and preserve guest history',()=>withStorage(m=>{
 assert.deepEqual(readLocalProfile(),{userId:null,username:''});
 assert.equal(writeLocalProfile(123,'  Eric  '),true);
 assert.deepEqual(readLocalProfile(),{userId:123,username:'Eric'});
 assert.equal(localProfileId(123),123);
 assert.equal(writeLocalProfile(-1,'bad'),false);
 saveLocalScore({userId:1,language:'es',category:'food',count:4});
 saveLocalScore({userId:123,language:'fr',category:'food',count:12});
 assert.equal(getLocalUserStats(123,true).totalGames,2);
 assert.equal(getLocalUserStats(123,true).personalBests[0].count,12);
 assert.equal(getLocalUserStats(123).totalGames,1);
 m.set('lok-lingu-userid','12oops');
 assert.equal(readLocalProfile().userId,null);
 m.set('lok-lingu-local-scores',JSON.stringify([null,{count:-1}]));
 assert.deepEqual(getLocalScores(),[]);
}));
test('guest playtime is off by default, device-specific and excluded from portable saves',()=>withStorage(m=>{
 assert.equal(guestPlaytimeEnabled(),false);
 assert.equal(setGuestPlaytimeEnabled(true),true);
 assert.equal(guestPlaytimeEnabled(),true);
 assert.equal(m.get(PLAYTIME_PREF_KEY),'true');
 assert.equal(Object.hasOwn(snapshot(),PLAYTIME_PREF_KEY),false);
 assert.equal(setGuestPlaytimeEnabled(false),true);
 assert.equal(guestPlaytimeEnabled(),false);
 m.set(PLAYTIME_PREF_KEY,'invalid');assert.equal(guestPlaytimeEnabled(),false);
}));
