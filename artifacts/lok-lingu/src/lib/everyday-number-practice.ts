import {normalizeDecimalDigits} from './number-words.ts';
import type {EverydayNumber} from '../data/everyday-numbers.ts';
export type EverydayMode='ordinal'|'clock'|'currency';
export function parseClock(input:string):string|null{
  const parts=input.trim().split(/[:：]/);
  if(parts.length!==2||parts.some(p=>p!==p.trim()))return null;
  const h=normalizeDecimalDigits(parts[0]),m=normalizeDecimalDigits(parts[1]);
  if(h===null||m===null||h.length>2||m.length!==2||Number(h)>23||Number(m)>59)return null;
  return h.padStart(2,'0')+':'+m;
}
export function matchesEverydayNumber(input:string,answer:string,mode:EverydayMode):boolean{
  if(mode==='clock')return parseClock(input)===answer;
  const normalized=normalizeDecimalDigits(input);
  if(mode==='currency')return /^(?:5|20|100)$/.test(answer)&&normalized!==null&&normalized.length<=3&&Number(normalized)===Number(answer);
  return /^(?:[1-9]|10)$/.test(answer)&&normalized!==null&&normalized.length<=2&&Number(normalized)===Number(answer);
}
export function shuffleDeck(deck:readonly EverydayNumber[],random:()=>number=Math.random):EverydayNumber[]{
  const result=[...deck];
  for(let i=result.length-1;i>0;i--){const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))));[result[i],result[j]]=[result[j],result[i]];}
  return result;
}
