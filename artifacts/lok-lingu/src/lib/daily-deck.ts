import {FALLBACK_WORDS,type WordEntry} from './offline-data.ts';
import {isDue,boxOf,recordAttempt} from './review';
import {getWordNote,type WordNote} from './journal';
import {matchTypedAnswer} from './speech-utils';

export type DeckFocus='mixed'|'due'|'new';
export type DeckSize=5|10|20;
export type DeckKind='due'|'new'|'familiar';
export type DeckCard=WordEntry & {category:string;kind:DeckKind};
export type DeckResult={card:DeckCard;outcome:'correct'|'incorrect'|'revealed'};
const key=(word:string)=>word.normalize('NFC').trim().toLowerCase();
const priority=['greetings','verbs','food','travel','house','family','body_parts','adjectives','work','school','technology','time','emotions','clothing','drinks','vegetables','animals','nature','weather','colors','sports','languages','countries'];

function validNote(n:WordNote,lang:string){
  return !!n&&n.lang===lang&&typeof n.word==='string'&&Number.isInteger(n.attempts)&&n.attempts>0&&Number.isInteger(n.correctCount)&&n.correctCount>=0&&n.correctCount<=n.attempts&&Number.isFinite(n.firstSeen)&&(n.lastSeen===undefined||Number.isFinite(n.lastSeen))&&(n.box===undefined||(Number.isInteger(n.box)&&n.box>=0&&n.box<=4));
}
function interleave<T>(lists:T[][]):T[]{
  const out:T[]=[];
  for(let i=0;i<Math.max(0,...lists.map(l=>l.length));i++)for(const list of lists)if(i<list.length)out.push(list[i]);
  return out;
}
export function buildDailyDeck(language:string,category:string,focus:DeckFocus,size:DeckSize,notes:readonly WordNote[]):DeckCard[]{
  if(!Object.hasOwn(FALLBACK_WORDS,language)||!['mixed','due','new'].includes(focus)||![5,10,20].includes(size))return [];
  const categories=FALLBACK_WORDS[language];
  const ids=category==='all'?priority.filter(c=>Object.hasOwn(categories,c)):category!=='numbers'&&Object.hasOwn(categories,category)?[category]:[];
  const known=new Map<string,WordNote>();
  for(const n of notes){
    if(!validNote(n,language))continue;
    const k=key(n.word),previous=known.get(k);
    if(!previous||(n.lastSeen??n.firstSeen)>(previous.lastSeen??previous.firstSeen))known.set(k,n);
  }
  // Interleave topics before deduplication: a mixed deck gives the learner
  // several contexts rather than all entries from the first category.
  const pool=interleave(ids.map(c=>categories[c].map(w=>({...w,category:c}))));
  const seen=new Set<string>();
  const due:{card:DeckCard;note:WordNote}[]=[],fresh:DeckCard[]=[],familiar:{card:DeckCard;note:WordNote}[]=[];
  for(const w of pool){
    const k=key(w.word);if(seen.has(k))continue;seen.add(k);
    const n=known.get(k);
    if(!n){fresh.push({...w,kind:'new'});continue;}
    if(isDue(n))due.push({card:{...w,kind:'due'},note:n});
    else familiar.push({card:{...w,kind:'familiar'},note:n});
  }
  const order=(a:{note:WordNote},b:{note:WordNote})=>boxOf(a.note)-boxOf(b.note)||(a.note.lastSeen??a.note.firstSeen)-(b.note.lastSeen??b.note.firstSeen);
  due.sort(order);familiar.sort(order);
  const available=focus==='due'?due.map(x=>x.card):focus==='new'?fresh:[...due.map(x=>x.card),...fresh,...familiar.map(x=>x.card)];
  return available.slice(0,size);
}
export function summarizeDeck(results:readonly DeckResult[]){
  const correct=results.filter(r=>r.outcome==='correct').length;
  const revealed=results.filter(r=>r.outcome==='revealed').length;
  return {correct,revealed,attempted:results.length-revealed,retry:results.filter(r=>r.outcome!=='correct').map(r=>r.card)};
}

// A reveal is deliberately outside the mastery scheduler. Only non-empty,
// explicitly submitted written answers create a review attempt.
export function gradeDailyCard(language:string,card:DeckCard,answer:string|null):{result:DeckResult;saved:boolean}|null{
  if(answer===null)return {result:{card,outcome:'revealed'},saved:true};
  if(!answer.trim())return null;
  const outcome=matchTypedAnswer(answer,card.word)?'correct':'incorrect';
  const before=getWordNote(language,card.word)?.attempts??0;
  recordAttempt(language,card.word,outcome==='correct');
  const saved=(getWordNote(language,card.word)?.attempts??0)===before+1;
  return {result:{card,outcome},saved};
}
