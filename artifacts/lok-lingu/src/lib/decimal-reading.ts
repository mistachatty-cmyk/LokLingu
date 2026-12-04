import {generateNumber,normalizeDecimalDigits} from './number-words.ts';
/** Educational decimal separator readout, not currency or fractional grammar.
 * Inputs are preserved as strings; no IEEE floating-point conversion. */
const markers:Record<string,[string,string]>={
  es:['menos','coma'],fr:['moins','virgule'],it:['meno','virgola'],de:['minus','Komma'],
  ja:['マイナス','点'],ko:['마이너스','점'],pt:['menos','vírgula'],zh:['负','点'],ru:['минус','запятая'],
  ar:['سالب','فاصلة'],hi:['ऋण','दशमलव'],nl:['min','komma'],pl:['minus','przecinek'],sv:['minus','komma'],
  tr:['eksi','virgül'],th:['ลบ','จุด'],vi:['âm','phẩy'],en:['minus','point'],
};
export type ParsedDecimal={negative:boolean;whole:string;fraction:string;canonical:string};
export function decimalSeparator(locale:string):string {
  try{return new Intl.NumberFormat(locale).formatToParts(1.1).find(x=>x.type==='decimal')?.value??'.';}catch{return '.';}
}
export function parseDecimal(input:string,locale:string):ParsedDecimal|null{
  const value=input.trim();
  if(value.length>205)return null;
  const negative=value.startsWith('-')||value.startsWith('−');
  const body=negative?value.slice(1):value;
  const sep=decimalSeparator(locale);
  // The dot is a canonical entry shortcut, and the locale separator is
  // accepted. Mixed grouping/decimal separators are never accepted.
  const parts=body.split(sep!=='.'&&body.includes(sep)?sep:'.');
  if(parts.length!==2||parts.some(p=>!p||p!==p.trim()))return null;
  const whole=normalizeDecimalDigits(parts[0]);const fraction=normalizeDecimalDigits(parts[1]);
  if(whole===null||fraction===null||whole.length>100||fraction.length>100)return null;
  const normalizedWhole=whole.replace(/^0+(?=\d)/,'');
  return {negative,whole:normalizedWhole,fraction,canonical:(negative?'-':'')+normalizedWhole+'.'+fraction};
}
export function readDecimal(input:string,language:string,locale=language){
  const parsed=parseDecimal(input,locale);
  if(!parsed||!Object.hasOwn(markers,language))return null;
  const whole=generateNumber(parsed.whole,language);
  const digits=[...parsed.fraction].map(d=>generateNumber(d,language)?.word);
  if(!whole||digits.some(d=>!d))return null;
  const [minus,point]=markers[language];
  return {...parsed,word:[parsed.negative?minus:'',whole.word,point,...digits].filter(Boolean).join(' '),wholeReading:whole.reading,separatorWord:point};
}
export function matchDecimal(answer:string,target:string,locale:string):boolean {
  const a=parseDecimal(answer,locale),b=parseDecimal(target,locale);
  // Dictation requires the actual readout, including trailing zeros.
  return a!==null&&b!==null&&a.canonical===b.canonical;
}
export function makeDecimalChallenge(random:()=>number=Math.random):string {
  const d=(max:number)=>Math.max(0,Math.min(max-1,Math.floor(random()*max)));
  const length=2+d(3);
  return (d(3)===0?'-':'')+String(d(1000))+'.'+Array.from({length},()=>String(d(10))).join('');
}
