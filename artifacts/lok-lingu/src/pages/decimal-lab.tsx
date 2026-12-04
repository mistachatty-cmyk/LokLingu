import {useMemo,useRef,useState,useEffect} from 'react';
import {Link} from 'wouter';
import {FALLBACK_LANGUAGES} from '@/lib/catalog-metadata';
import {readDecimal,decimalSeparator,matchDecimal,makeDecimalChallenge} from '@/lib/decimal-reading';
import {speakWord,toLocale} from '@/lib/speech-utils';
const button='min-h-12 rounded-xl border border-border px-3 py-2 text-sm font-bold hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50';
function initialLanguage(){try{const v=localStorage.getItem('lok-lingu-lang');return FALLBACK_LANGUAGES.some(l=>l.code===v)?v!:'es';}catch{return 'es';}}
export default function DecimalLab(){
  const [lang,setLang]=useState(initialLanguage);
  const [input,setInput]=useState('12.050');
  const [challenge,setChallenge]=useState<string|null>(null);
  const [answer,setAnswer]=useState('');
  const [result,setResult]=useState<'correct'|'incorrect'|'revealed'|null>(null);
  const [hits,setHits]=useState(0);const [attempts,setAttempts]=useState(0);
  const [notice,setNotice]=useState('');
  const locked=useRef(false);
  const locale=toLocale(lang);
  const preview=useMemo(()=>readDecimal(input,lang,locale),[input,lang,locale]);
  const task=challenge===null?null:readDecimal(challenge,lang,locale);
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  function listen(word:string){if(!window.speechSynthesis?.getVoices().some(v=>v.lang.toLowerCase().split(/[-_]/)[0]===locale.toLowerCase().split('-')[0])){setNotice('No matching device voice detected. The written exercise is available.');return;}setNotice('Playback requested.');void speakWord(word,lang);}
  function start(){window.speechSynthesis?.cancel();setChallenge(makeDecimalChallenge());setAnswer('');setResult(null);locked.current=false;setNotice('Read the words and type the number, including every fractional digit.');}
  function check(){if(!task||locked.current||!answer.trim())return;locked.current=true;const hit=matchDecimal(answer,task.canonical,locale);setResult(hit?'correct':'incorrect');setHits(n=>n+Number(hit));setAttempts(n=>n+1);}
  return <main className="mx-auto max-w-xl space-y-5 px-4 py-6 pb-12">
    <Link href="/numbers" className="inline-flex min-h-11 items-center text-sm text-muted-foreground">Back to Number Lab</Link>
    <header className="rounded-3xl border border-primary/30 bg-primary/5 p-5"><p className="text-xs font-bold uppercase tracking-widest text-primary">Number Lab · exact decimal reading</p><h1 className="mt-2 text-3xl font-black">Decimal Lab</h1><p className="mt-2 text-sm text-muted-foreground">Explore positive and negative decimals, keep every trailing zero, and practice converting written number words back to digits.</p><p className="mt-3 text-xs text-muted-foreground">This uses the spoken separator and individual fractional digits, not natural fraction or currency grammar. Language forms remain editorial draft.</p></header>
    <label className="block text-xs font-bold">Language<select value={lang} onChange={e=>{window.speechSynthesis?.cancel();setLang(e.target.value);setChallenge(null);setResult(null);setAnswer('');setNotice('');}} className="mt-1 block min-h-12 w-full rounded-xl border bg-background p-3 text-base">{FALLBACK_LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label>
    <section className="rounded-2xl border bg-card p-4 space-y-3"><h2 className="text-lg font-black">Explore a decimal</h2><label className="block text-xs font-bold">Exact decimal<input value={input} onChange={e=>setInput(e.target.value)} inputMode="text" autoComplete="off" maxLength={205} className="mt-1 block w-full min-h-12 rounded-xl border bg-background p-3 font-mono text-base"/></label><p className="text-xs text-muted-foreground">Use a dot or the language's decimal separator ({decimalSeparator(locale)}). No grouping or exponents. Up to 100 digits on either side.</p>
    <div aria-live="polite" className="min-h-24 rounded-xl border bg-muted/30 p-4">
      {preview?<><p className="font-mono text-xs break-all text-muted-foreground">{preview.canonical}</p><p lang={lang} dir="auto" className="mt-2 text-xl font-bold break-words" style={{overflowWrap:'anywhere'}}>{preview.word}</p><p className="mt-2 text-xs text-muted-foreground">{preview.fraction.length} fractional digits · separator: {preview.separatorWord}</p></>:<p className="text-sm text-muted-foreground">Enter a valid decimal, such as 12.050 or -0.25.</p>}
    </div>
    <div className="flex flex-wrap gap-2">{['0.5','1.00','-0.025','1234.5678'].map(x=><button key={x} onClick={()=>setInput(x)} className={button}>{x}</button>)}</div>
    <button disabled={!preview} onClick={()=>preview&&listen(preview.word)} className={button+' w-full'}>Listen to decimal</button></section>
    <section className="rounded-2xl border border-primary/30 bg-card p-4 space-y-3"><h2 className="text-lg font-black">Read and convert</h2><p className="text-xs text-muted-foreground">{hits}/{attempts} correct · zeros and minus signs count</p><button onClick={start} className={button+' w-full bg-primary text-primary-foreground'}>{task?'Another challenge':'Start challenge'}</button>
    {task&&<><p lang={lang} dir="auto" className="rounded-xl border p-3 text-lg font-bold break-words">{task.word}</p><label className="block text-xs font-bold">Enter the decimal<input value={answer} disabled={!!result} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')check();}} className="mt-1 block min-h-12 w-full rounded-xl border bg-background p-3 font-mono text-base" autoComplete="off"/></label>
    {!result?<div className="grid grid-cols-2 gap-2"><button onClick={check} disabled={!answer.trim()} className={button+' bg-primary text-primary-foreground'}>Check</button><button className={button} onClick={()=>{locked.current=true;setResult('revealed');}}>Reveal</button></div>:<div role="status" className="rounded-xl border p-3"><p className="font-bold">{result==='correct'?'Correct!':result==='incorrect'?'Compare the exact digits':'Revealed — not scored'}</p><p className="font-mono">{task.canonical}</p></div>}</>}
    </section><p role="status" className="text-sm text-muted-foreground">{notice}</p>
  </main>;
}
