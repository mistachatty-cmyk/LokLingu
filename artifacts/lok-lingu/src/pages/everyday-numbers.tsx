import {useMemo,useState,useRef,useEffect} from 'react';
import {Link} from 'wouter';
import {FALLBACK_LANGUAGES} from '@/lib/catalog-metadata';
import {ordinalDeck,clockDeck,currencyDeck,type EverydayNumber} from '@/data/everyday-numbers';
import {matchesEverydayNumber,shuffleDeck,type EverydayMode} from '@/lib/everyday-number-practice';
import {speakWord,toLocale} from '@/lib/speech-utils';
const control='min-h-12 rounded-xl border border-border px-3 py-2 text-sm font-bold hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50';
const initialLanguage=()=>{try{const saved=localStorage.getItem('lok-lingu-lang');return FALLBACK_LANGUAGES.some(l=>l.code===saved)?saved!:'es';}catch{return 'es';}};
function ClockFace({time}:{time:string}){
  const [h,m]=time.split(':').map(Number);
  return <svg aria-hidden="true" viewBox="0 0 80 80" width="72" height="72" className="shrink-0 text-primary">
    <circle cx="40" cy="40" r="36" fill="none" stroke="currentColor" strokeWidth="2"/>
    {Array.from({length:12},(_,i)=><path key={i} d="M40 7v5" transform={'rotate('+i*30+' 40 40)'} stroke="currentColor" strokeWidth="1.5"/>)}
    <path d="M40 40V22" transform={'rotate('+(h%12*30+m*.5)+' 40 40)'} stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    <path d="M40 40V12" transform={'rotate('+m*6+' 40 40)'} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/><circle cx="40" cy="40" r="2.5" fill="currentColor"/>
  </svg>;
}
export default function EverydayNumbers(){
  const [language,setLanguage]=useState(initialLanguage);
  const [mode,setMode]=useState<EverydayMode>('ordinal');
  const [round,setRound]=useState<EverydayNumber[]|null>(null);
  const [index,setIndex]=useState(0);const [answer,setAnswer]=useState('');
  const [feedback,setFeedback]=useState<'correct'|'incorrect'|'revealed'|null>(null);
  const [hits,setHits]=useState(0);const [attempts,setAttempts]=useState(0);
  const [notice,setNotice]=useState('');const locked=useRef(false);
  const deck=useMemo(()=>mode==='ordinal'?ordinalDeck(language):mode==='clock'?clockDeck(language):currencyDeck(language),[mode,language]);
  const current=round?.[index];
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  function stop(){window.speechSynthesis?.cancel();setNotice('');}
  function listen(word:string){const locale=toLocale(language);if(!window.speechSynthesis?.getVoices().some(v=>v.lang.toLowerCase().split(/[-_]/)[0]===locale.toLowerCase().split('-')[0])){setNotice('No matching device voice detected. Written practice is available.');return;}void speakWord(word,language);setNotice('Speech playback requested.');}
  function start(){stop();setRound(shuffleDeck(deck));setIndex(0);setAnswer('');setFeedback(null);setHits(0);setAttempts(0);locked.current=false;}
  function check(){if(!current||locked.current||!answer.trim())return;locked.current=true;const correct=matchesEverydayNumber(answer,current.answer,mode);setFeedback(correct?'correct':'incorrect');setHits(n=>n+Number(correct));setAttempts(n=>n+1);}
  function next(){if(!locked.current)return;stop();locked.current=false;setIndex(i=>i+1);setAnswer('');setFeedback(null);}
  return <main className="mx-auto max-w-xl space-y-5 px-4 py-6 pb-12">
    <Link href="/numbers" className="inline-flex min-h-11 items-center text-sm text-muted-foreground">Back to Number Lab</Link>
    <header className="rounded-3xl border border-primary/30 bg-primary/5 p-5"><p className="text-xs font-bold uppercase tracking-widest text-primary">Number Lab · everyday practice</p><h1 className="mt-2 text-3xl font-black">Everyday Numbers</h1><p className="mt-2 text-sm text-muted-foreground">Discover ordering, money and clock-time phrases, then practice decoding the written forms.</p><label className="mt-4 block text-xs font-bold">Language<select disabled={!!round} value={language} onChange={e=>{stop();setLanguage(e.target.value);}} className="mt-1 block min-h-12 w-full rounded-xl border bg-background p-3 text-base">{FALLBACK_LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label></header>
    <div className="grid grid-cols-3 gap-2">{(['ordinal','clock','currency'] as const).map(m=><button key={m} disabled={!!round} aria-pressed={mode===m} onClick={()=>{stop();setMode(m);}} className={control+(mode===m?' bg-primary/10 border-primary':'')}>{m==='ordinal'?'Ordinal numbers':m==='clock'?'Clock times':'Currency'}</button>)}</div>
    <p className="text-xs text-muted-foreground">{mode==='ordinal'?'First to tenth in common standalone forms. Gender, case and context can change endings; some languages use formal ordering forms.':mode==='clock'?'Seven curated everyday clock phrases. Learn their 24-hour timetable equivalents, not a universal time grammar generator.':'Three sample amounts in one example currency per language. Practice reading whole units; these are not prices or exchange rates.'} Native-language review pending.</p>
    {!round?<section className="space-y-3 rounded-2xl border bg-card p-4"><h2 className="text-lg font-black">{mode==='ordinal'?'First to tenth':mode==='clock'?'A day on the clock':'Sample currency amounts'}</h2><button className={control+' w-full bg-primary text-primary-foreground'} onClick={start}>Practice this deck</button>{deck.map(item=><article key={item.id} className="flex items-center gap-3 rounded-xl border p-3">
      {mode==='clock'?<ClockFace time={item.answer}/>:<div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xl font-black text-primary">{item.answer}</div>}
      <div className="min-w-0 flex-1"><p className="text-xs text-muted-foreground">{mode==='clock'?item.answer+' · ':''}{item.meaning}</p><p lang={language} dir="auto" className="font-bold break-words">{item.word}</p><button className={control+' mt-2'} onClick={()=>listen(item.word)}>Listen</button></div></article>)}</section>:<section className="space-y-4 rounded-2xl border border-primary/30 bg-card p-4">
      {current?<><p className="text-xs font-bold uppercase tracking-widest text-primary">{index+1} / {round.length}</p><p lang={language} dir="auto" className="text-2xl font-black break-words">{current.word}</p><label className="block text-xs font-bold">{mode==='clock'?'24-hour time (HH:MM)':mode==='currency'?'Whole currency units':'Ordinal position (1–10)'}<input value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')check();}} disabled={!!feedback} inputMode={mode==='clock'?'text':'numeric'} className="mt-1 block w-full min-h-12 rounded-xl border bg-background p-3 text-base font-mono" autoComplete="off" placeholder={mode==='clock'?'14:15':mode==='currency'?'20':'3'}/></label>
      {!feedback?<div className="grid grid-cols-2 gap-2"><button disabled={!answer.trim()} onClick={check} className={control+' bg-primary text-primary-foreground'}>Check</button><button onClick={()=>{locked.current=true;setFeedback('revealed');}} className={control}>Reveal</button></div>:<div role="status" className="space-y-3 rounded-xl border p-3"><p className="font-bold">{feedback==='correct'?'Correct!':feedback==='incorrect'?'Compare the answer':'Answer revealed — not scored'}</p><div className="flex items-center gap-3">{mode==='clock'&&<ClockFace time={current.answer}/>}<p className="font-mono text-xl">{current.answer} · {current.meaning}</p></div><div className="grid grid-cols-2 gap-2"><button className={control} onClick={()=>listen(current.word)}>Listen</button><button className={control+' bg-primary text-primary-foreground'} onClick={next}>Continue</button></div></div>}</>:<><h2 className="text-2xl font-black">Session complete</h2><p className="font-bold">{hits}/{attempts} correct · {round.length-attempts} revealed</p></>}
      <button className={control+' w-full'} onClick={()=>{stop();setRound(null);}}>{current?'End practice':'Back to deck'}</button>
    </section>}
    <p role="status" className="text-xs text-muted-foreground">{notice}</p>
  </main>;
}
