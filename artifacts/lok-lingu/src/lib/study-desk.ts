import { FALLBACK_WORDS } from './offline-data.ts';
import type { WordNote } from './journal';
import { getCoverage } from './word-coverage';
import { boxOf, isDue } from './review';

export type TopicProgress = { category:string; total:number; practiced:number; mastered:number; due:number; unseen:number };
export type StudyRoutine = { language:string; category:string; mode:'voice'|'draw' };
export const ROUTINES_KEY = 'lok-lingu-study-routines-v1';
function normalized(word:string) { return word.normalize('NFC').trim().toLowerCase(); }
/** Catalog vocabulary only; generated numbers use Number Lab instead of finite mastery claims. */
export function buildStudyProgress(language:string, notes:readonly WordNote[]): TopicProgress[] {
  const entries = Object.hasOwn(FALLBACK_WORDS,language) ? FALLBACK_WORDS[language] : undefined;
  if (!entries) return [];
  const byWord = new Map<string,WordNote>();
  for (const n of notes) {
    if (!n || n.lang !== language || typeof n.word !== 'string' || !Number.isFinite(n.attempts) || n.attempts <= 0 ||
      !Number.isFinite(n.correctCount) || n.correctCount < 0 || n.correctCount > n.attempts || !Number.isFinite(n.firstSeen) ||
      (n.lastSeen !== undefined && !Number.isFinite(n.lastSeen)) ||
      (n.box !== undefined && (!Number.isInteger(n.box) || n.box < 0 || n.box > 4))) continue;
    const key=normalized(n.word);
    if (!byWord.has(key) || (byWord.get(key)!.lastSeen ?? byWord.get(key)!.firstSeen) < (n.lastSeen ?? n.firstSeen)) byWord.set(key,n);
  }
  return Object.entries(entries).filter(([category])=>category!=='numbers').map(([category,list])=>{
    const words=[...new Set(list.map(e=>normalized(e.word)))];
    const practiced=words.flatMap(word=>byWord.has(word)?[byWord.get(word)!]:[]);
    return {category,total:words.length,practiced:practiced.length,mastered:practiced.filter(n=>boxOf(n)===4).length,due:practiced.filter(isDue).length,unseen:words.length-practiced.length};
  });
}
export function recommendedTopic(topics:readonly TopicProgress[]): TopicProgress|undefined {
  // Prioritize actual due words; otherwise introduce fresh words in useful everyday topics.
  const priority=['greetings','food','verbs','travel','family','house','body_parts','adjectives'];
  const rank=(c:string)=>priority.includes(c)?priority.indexOf(c):priority.length;
  return [...topics].filter(t=>t.total>0).sort((a,b)=>b.due-a.due || Number(b.unseen>0)-Number(a.unseen>0) || rank(a.category)-rank(b.category) || b.unseen-a.unseen)[0];
}
export function isRoutine(value:unknown):value is StudyRoutine {
  if (!value || typeof value!=='object')return false;
  const r=value as StudyRoutine;
  return typeof r.language==='string' && typeof r.category==='string' && Object.hasOwn(FALLBACK_WORDS,r.language) &&
    Object.hasOwn(FALLBACK_WORDS[r.language],r.category) && getCoverage(r.language,r.category).count>0 &&
    (r.mode==='voice'||r.mode==='draw');
}
export function parseRoutines(raw:string|null):StudyRoutine[] {
  try {
    const items:unknown=JSON.parse(raw??'[]');if(!Array.isArray(items))return [];
    const seen=new Set<string>();
    return items.filter(isRoutine).filter(r=>{const key=r.language+':'+r.category+':'+r.mode;if(seen.has(key))return false;seen.add(key);return true;}).slice(0,12).map(({language,category,mode})=>({language,category,mode}));
  }catch{return [];}
}
export function readRoutines():StudyRoutine[] {try{return parseRoutines(localStorage.getItem(ROUTINES_KEY));}catch{return [];}}
export function saveRoutines(routines:StudyRoutine[]):boolean {
  try{localStorage.setItem(ROUTINES_KEY,JSON.stringify(parseRoutines(JSON.stringify(routines))));return true;}catch{return false;}
}
