import {getPhraseDeck} from './phrasebook.ts';
import type {PhraseContext} from '../data/practical-phrases.ts';
import {VOCAB_LANGS} from '../data/vocabulary-languages.ts';
import type {SceneKind} from '../data/adventures.ts';
export type MissionScene=SceneKind|'hotel'|'office'|'shop';
export type MissionDefinition={id:PhraseContext;title:string;npc:string;scene:MissionScene;goal:string;ending:string;prompts:{phrase:string;line:string;hint:string}[]};
export const MISSIONS:MissionDefinition[]=[
 {id:'conversation',title:'Find your voice',npc:'Conversation partner',scene:'cafe',goal:'Recover when a conversation moves too quickly.',ending:'You kept the conversation going.',prompts:[
  {phrase:'phrase-1',line:'Your partner speaks much faster than you can follow.',hint:'Ask them to slow down, not repeat the entire conversation.'},
  {phrase:'phrase-2',line:'You missed the last sentence. Ask to hear it again.',hint:'Request repetition politely.'},
  {phrase:'phrase-5',line:'Your partner points to a word you have never seen.',hint:'Ask what the word means.'}]},
 {id:'travel',title:'The next departure',npc:'Station attendant',scene:'station',goal:'Find transport and get ready to leave.',ending:'You have the information you need to continue your journey.',prompts:[
  {phrase:'phrase-7',line:'You need to locate the station before buying anything.',hint:'Ask where the station is.'},
  {phrase:'phrase-9',line:'You arrive at the ticket counter and need a ticket.',hint:'Say you need a ticket.'},
  {phrase:'phrase-12',line:'Your bus is on the departure board. Ask when it leaves.',hint:'Request its departure time.'}]},
 {id:'cafe',title:'A table for tea',npc:'Barista',scene:'cafe',goal:'Order, enjoy, and politely finish a café visit.',ending:'Your visit is complete. You handled a real-life ordering routine.',prompts:[
  {phrase:'phrase-14',line:'The barista welcomes you. You want to see the menu.',hint:'Ask for the menu before ordering.'},
  {phrase:'phrase-15',line:'You choose tea from the menu.',hint:'Request tea, not water or the bill.'},
  {phrase:'phrase-17',line:'You have finished your drink and are ready to pay.',hint:'Ask for the bill.'}]},
 {id:'work',title:'A productive meeting',npc:'Colleague',scene:'office',goal:'Communicate clearly in a simple work meeting.',ending:'You and your colleague have a clear next step.',prompts:[
  {phrase:'phrase-20',line:'The meeting has begun, but you need clarification.',hint:'Tell your colleague you have a question.'},
  {phrase:'phrase-21',line:'You need them to send the details in an email.',hint:'Ask for an email.'},
  {phrase:'phrase-22',line:'You want to arrange a follow-up meeting tomorrow.',hint:'Ask whether you can meet tomorrow.'}]},
 {id:'shopping',title:'The perfect fit',npc:'Shop assistant',scene:'shop',goal:'Choose clothing and complete a purchase.',ending:'Your shopping trip is complete.',prompts:[
  {phrase:'phrase-25',line:'The garment is too big. You need a smaller size.',hint:'Ask whether a smaller size is available.'},
  {phrase:'phrase-26',line:'You found a better size but want to try it on first.',hint:'Ask permission to try it on.'},
  {phrase:'phrase-28',line:'At the till, you want to pay using a card.',hint:'Ask whether card payment is accepted.'}]},
 {id:'hotel',title:'Room for the night',npc:'Receptionist',scene:'hotel',goal:'Check in and learn the basic details of your stay.',ending:'You are ready to settle into your room.',prompts:[
  {phrase:'phrase-31',line:'The receptionist asks whether you booked a room.',hint:'Explain that you have a reservation.'},
  {phrase:'phrase-32',line:'You want to know whether breakfast is included.',hint:'Ask about breakfast, not the departure time.'},
  {phrase:'phrase-33',line:'You need to know when to leave your room.',hint:'Ask what time checkout is.'}]},
 {id:'help',title:'A helping hand',npc:'Information desk attendant',scene:'station',goal:'Practice asking for ordinary assistance.',ending:'You communicated the problem and asked for the help you needed.',prompts:[
  {phrase:'phrase-37',line:'You approach the information desk because you need assistance.',hint:'Start with a polite request for help.'},
  {phrase:'phrase-39',line:'Explain that you cannot find your bag.',hint:'Say that you lost your bag.'},
  {phrase:'phrase-40',line:'The attendant gives instructions that you want recorded.',hint:'Ask them to write it down.'}]},
 {id:'friends',title:'A new friend',npc:'New acquaintance',scene:'gallery',goal:'Start a friendly conversation and make a future plan.',ending:'You found common ground and made a connection.',prompts:[
  {phrase:'phrase-43',line:'You meet someone new and want to know their name.',hint:'Ask their name.'},
  {phrase:'phrase-46',line:'They ask what you enjoy. You like music.',hint:'Tell them that you like music.'},
  {phrase:'phrase-47',line:'The conversation went well. You want to meet again.',hint:'Ask whether they would like to meet again.'}]},
];
export type MissionOption={id:string;word:string;meaning:string};
export type MissionTurn={line:string;hint:string;correct:MissionOption;options:MissionOption[]};
function shuffle<T>(values:readonly T[],random:()=>number):T[]{
 const out=[...values];for(let i=out.length-1;i>0;i--){const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))));[out[i],out[j]]=[out[j],out[i]];}return out;
}
export function buildMission(language:string,id:PhraseContext,random:()=>number=Math.random):MissionTurn[]{
 const mission=MISSIONS.find(m=>m.id===id);
 if(!mission)return [];
 const deck=getPhraseDeck(language,id);
 // Use the canonical catalog forms. Never fabricate missing translations.
 return mission.prompts.flatMap(p=>{
   const correct=deck.find(c=>c.id===p.phrase);
   if(!correct)return [];
   const distractors=shuffle(deck.filter(c=>c.id!==correct.id&&c.word!==correct.word),random).slice(0,2);
   if(distractors.length!==2)return [];
   return [{line:p.line,hint:p.hint,correct,options:shuffle([correct,...distractors],random)}];
 });
}
export type MissionRecord={completed:number;best:number};
export const MISSION_STORAGE='lok-lingu-guided-missions-v1';
export function parseMissionRecords(raw:string|null):Record<string,MissionRecord>{
 try {
   const data=JSON.parse(raw??'{}');if(!data||typeof data!=='object'||Array.isArray(data))return {};
   return Object.fromEntries(Object.entries(data).flatMap(([key,value])=>{
     const [lang,id,...rest]=key.split(':');const v=value as MissionRecord;
     return rest.length===0&&VOCAB_LANGS.some(l=>l===lang)&&MISSIONS.some(m=>m.id===id)&&v&&Number.isInteger(v.completed)&&v.completed>0&&v.completed<=1000000&&Number.isInteger(v.best)&&v.best>=0&&v.best<=3?[[key,{completed:v.completed,best:v.best}] as const]:[];
   }));
 }catch{return {};}
}
export function readMissionRecords(){try{return parseMissionRecords(localStorage.getItem(MISSION_STORAGE));}catch{return {};}}
export function saveMission(language:string,id:PhraseContext,firstTry:number):{record:MissionRecord;saved:boolean}{
 if(!VOCAB_LANGS.some(l=>l===language)||!MISSIONS.some(m=>m.id===id)||!Number.isInteger(firstTry)||firstTry<0||firstTry>3)return {record:{completed:0,best:0},saved:false};
 const records=readMissionRecords(),key=language+':'+id;
 const prev=records[key]??{completed:0,best:0};
 const record={completed:Math.min(1000000,prev.completed+1),best:Math.max(prev.best,Math.min(3,Math.max(0,Math.floor(firstTry))))};
 try {localStorage.setItem(MISSION_STORAGE,JSON.stringify({...records,[key]:record}));return {record,saved:true};}catch{return {record,saved:false};}
}
