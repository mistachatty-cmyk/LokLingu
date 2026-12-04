import { parseCountingNumber } from './number-words.ts';
/** Generate exact decimal strings, never floating-point values. 100 digits
 * is a practical drill limit, not a limit of the counting engine. */
export function makeDictationNumber(digits:number,random:()=>number=Math.random):string {
  if (!Number.isInteger(digits)||digits<1||digits>100)throw new RangeError('Choose 1–100 digits');
  const sample=(max:number)=>Math.min(max-1,Math.max(0,Math.floor(random()*max)));
  return String(digits===1?sample(10):sample(9)+1)+Array.from({length:digits-1},()=>String(sample(10))).join('');
}
export function matchDictation(answer:string,target:string):boolean {
  const a=parseCountingNumber(answer),b=parseCountingNumber(target);
  return a!==null&&b!==null&&a===b;
}
