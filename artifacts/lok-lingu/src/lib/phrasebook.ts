import { PRACTICAL_PHRASES, type PhraseContext } from '../data/practical-phrases.ts';
import { FALLBACK_WORDS } from './offline-data.ts';
export const CONTEXTS: {id:PhraseContext;title:string;description:string}[] = [
  {id:'conversation',title:'First conversation',description:'Clarify, slow down, and keep a conversation going.'},
  {id:'travel',title:'On the move',description:'Find transport, directions, exits and departure times.'},
  {id:'cafe',title:'At the café',description:'Order politely, ask prices and pay the bill.'},
  {id:'work',title:'At work',description:'Meet, ask questions, communicate and collaborate.'},
  {id:'shopping',title:'Shopping',description:'Ask about sizes, try items, pay and request a receipt.'},
  {id:'hotel',title:'At the hotel',description:'Check in, request amenities and ask about your stay.'},
  {id:'help',title:'Asking for help',description:'Get assistance, retrieve lost belongings and communicate clearly.'},
  {id:'friends',title:'Meeting friends',description:'Introduce yourself, find common interests and make plans.'},
];
export function getPhraseDeck(language:string,context:PhraseContext) {
  if(!Object.hasOwn(FALLBACK_WORDS,language))return [];
  return PRACTICAL_PHRASES.filter(p=>p.context===context).flatMap(p=>{
    // Do not double-count or create an orphan review note if an existing
    // catalog entry has a different form for the same English meaning.
    const entry=FALLBACK_WORDS[language][p.category]?.find(w=>w.translation===p.meaning);
    return entry?[{id:p.id,category:p.category,meaning:p.meaning,word:entry.word}]:[];
  });
}
