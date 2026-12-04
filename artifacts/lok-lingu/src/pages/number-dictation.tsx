import { useEffect, useRef, useState } from 'react';
import { Link } from 'wouter';
import { FALLBACK_LANGUAGES } from '@/lib/catalog-metadata';
import { generateNumber } from '@/lib/number-words';
import { makeDictationNumber, matchDictation } from '@/lib/number-dictation';
import { toLocale } from '@/lib/speech-utils';
const control='min-h-12 rounded-xl border border-border px-3 py-2 text-sm font-bold focus-visible:ring-2 focus-visible:ring-primary';
function initialLanguage(){try{const saved=localStorage.getItem('lok-lingu-lang');return FALLBACK_LANGUAGES.some(l=>l.code===saved)?saved!:'es';}catch{return 'es';}}
export default function NumberDictation(){
  const [language,setLanguage]=useState(initialLanguage);
  const [digits,setDigits]=useState(2);
  const [target,setTarget]=useState<string|null>(null);
  const [answer,setAnswer]=useState('');
  const [result,setResult]=useState<'correct'|'incorrect'|'revealed'|null>(null);
  const [status,setStatus]=useState('Choose a length and generate a challenge.');
  const [voices,setVoices]=useState<'checking'|'available'|'unavailable'>('checking');
  const [played,setPlayed]=useState(false);
  const [playing,setPlaying]=useState(false);
  const ticket=useRef(0);
  const [scores,setScores]=useState({correct:0,attempts:0});
  const locked=useRef(false);
  useEffect(()=>()=>{ticket.current++;window.speechSynthesis?.cancel();},[]);
  useEffect(()=>{
    if(!window.speechSynthesis){setVoices('unavailable');return;}
    const check=()=>{const v=window.speechSynthesis.getVoices();const base=toLocale(language).split('-')[0].toLowerCase();setVoices(v.some(x=>x.lang.toLowerCase().split(/[-_]/)[0]===base)?'available':v.length?'unavailable':'checking');};
    check();window.speechSynthesis.addEventListener('voiceschanged',check);return()=>window.speechSynthesis.removeEventListener('voiceschanged',check);
  },[language]);
  function stop(){ticket.current++;window.speechSynthesis?.cancel();setPlaying(false);setPlayed(false);}
  function reset(){stop();setTarget(null);setAnswer('');setResult(null);locked.current=false;setStatus('Generate a new challenge.');}
  function next(){stop();setTarget(makeDictationNumber(digits));setAnswer('');setResult(null);locked.current=false;setStatus('Listen, then type the number you heard.');}
  const generated=target===null?null:generateNumber(target,language);
  function listen(){
    if(!generated||!window.speechSynthesis)return;
    stop();const current=ticket.current;const locale=toLocale(language);const voice=window.speechSynthesis.getVoices().find(v=>v.lang.replace('_','-').toLowerCase().split('-')[0]===locale.split('-')[0].toLowerCase());
    if(!voice){setStatus('No matching device voice is ready.');return;}
    setPlaying(true);setStatus('Playing number. Replay as often as needed.');
    // Small chunks avoid long-utterance browser limits while preserving digit order.
    const chunks:string[]=[];let chunk='';for(const w of generated.word.split(' ')){if(chunk&&chunk.length+w.length>120){chunks.push(chunk);chunk='';}chunk+=(chunk?' ':'')+w;}if(chunk)chunks.push(chunk);
    const play=(index:number)=>{
      if(current!==ticket.current)return;
      if(index>=chunks.length){setPlaying(false);setPlayed(true);setStatus('Playback ended. Enter the number or listen again.');return;}
      const utterance=new SpeechSynthesisUtterance(chunks[index]);utterance.lang=locale;utterance.voice=voice;utterance.rate=.85;
      let settled=false;const timer=window.setTimeout(()=>fail(),Math.max(10000,chunks[index].length*350));
      const finish=()=>{if(settled)return false;settled=true;window.clearTimeout(timer);return current===ticket.current;};
      const fail=()=>{if(!finish())return;ticket.current++;window.speechSynthesis.cancel();setPlaying(false);setStatus('Playback did not complete. Try listening again or reveal the answer.');};
      utterance.onend=()=>{if(finish())play(index+1);};utterance.onerror=fail;
      try{window.speechSynthesis.speak(utterance);}catch{fail();}
    };play(0);
  }
  function check(){if(locked.current||target===null||!answer.trim()||!played)return;locked.current=true;const hit=matchDictation(answer,target);setResult(hit?'correct':'incorrect');setScores(s=>({correct:s.correct+Number(hit),attempts:s.attempts+1}));setStatus(hit?'Correct. Great listening.':'Not quite. Compare the answer and try a new challenge.');}
  return <main className="mx-auto max-w-lg space-y-5 px-4 py-6 pb-12">
    <Link href="/numbers" className="inline-flex min-h-11 items-center text-sm text-muted-foreground">Back to Number Lab</Link>
    <header className="rounded-3xl border border-primary/30 bg-primary/5 p-5"><p className="text-xs font-bold uppercase tracking-widest text-primary">Number Lab · listening practice</p><h1 className="mt-2 text-3xl font-black">Number Dictation</h1><p className="mt-2 text-sm text-muted-foreground">Hear a number in your language, then enter its exact digits. No timer, no guessing from visible words.</p><p className="mt-3 text-sm font-mono">{scores.correct}/{scores.attempts} correct this session</p></header>
    <section className="space-y-3 rounded-2xl border bg-card p-4">
      <label className="block text-xs font-bold">Language<select value={language} onChange={e=>{reset();setLanguage(e.target.value);}} className="mt-1 block min-h-12 w-full rounded-xl border bg-background p-3 text-base">{FALLBACK_LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label>
      <label className="block text-xs font-bold">Number length<select className="mt-1 block min-h-12 w-full rounded-xl border bg-background p-3 text-base" value={digits} onChange={e=>{reset();setDigits(Number(e.target.value));}}>{[1,2,3,4,6,9,12,15,20,50,100].map(n=><option key={n} value={n}>{n} digit{n===1?'':'s'}</option>)}</select></label>
      <p className="text-xs text-muted-foreground">Long numbers use exact digit reading beyond the language’s cardinal range. {voices==='available'?'Matching device voice detected.':voices==='checking'?'Device voice list not confirmed.':'No matching voice detected. Install or enable a device voice to listen.'}</p>
      <button className="w-full min-h-12 rounded-xl bg-primary font-bold text-primary-foreground" onClick={next}>Generate {target?'another':'a'} challenge</button>
    </section>
    {generated&&<section className="space-y-4 rounded-2xl border border-primary/30 bg-card p-4">
      <p className="text-xs uppercase tracking-widest text-primary font-bold">{generated.reading==='cardinal'?'Cardinal reading':'Digit-by-digit reading'}</p>
      <button disabled={voices!=='available'||playing} onClick={listen} className={control+' w-full bg-primary/10 disabled:opacity-50'}>{playing?'Playing…':'Listen to number'}</button>
      <label className="block text-xs font-bold">Number you heard<input inputMode="numeric" autoComplete="off" disabled={!!result} value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')check();}} className="mt-1 block min-h-12 w-full rounded-xl border bg-background p-3 text-base font-mono" aria-label="Number you heard"/></label>
      {!result?<div className="grid grid-cols-2 gap-2"><button disabled={!answer.trim()||!played} className={control+' bg-primary text-primary-foreground disabled:opacity-50'} onClick={check}>Check</button><button className={control} onClick={()=>{stop();locked.current=true;setResult('revealed');setStatus('Answer revealed. This is not counted as an attempt.');}}>Reveal answer</button></div>:<div className="space-y-2 rounded-xl border p-3"><p className="text-sm font-bold">{result==='correct'?'Correct':result==='incorrect'?'Correct answer':'Answer'}</p><p className="font-mono break-all">{target}</p><p lang={language} dir="auto" className="break-words" style={{overflowWrap:'anywhere'}}>{generated.word}</p></div>}
    </section>}
    <p role="status" className="text-sm text-muted-foreground">{status}</p>
  </main>;
}
