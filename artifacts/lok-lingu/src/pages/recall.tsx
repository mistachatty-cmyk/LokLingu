import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';
import { ArrowLeft, Brain, Zap, Volume2, Check, RotateCcw } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FALLBACK_WORDS, FALLBACK_LANGUAGES } from '@/lib/offline-data';
import { ADVENTURES } from '@/data/adventures';
import { WORLD_PATHS, turnsForPath } from '@/data/world-paths';
import { WORLD_DISCOVERIES } from '@/data/world-discoveries';
import { getAllNotes } from '@/lib/journal';
import { isDue, recordAttempt } from '@/lib/review';
import { matchTypedAnswer, speakWord } from '@/lib/speech-utils';

type Card = { lang:string; word:string; translation:string };
function getCards(rush: boolean): Card[] {
  const lang = localStorage.getItem('lok-lingu-lang') || 'es';
  const all = [...Object.entries(FALLBACK_WORDS).flatMap(([lang, cats])=>Object.values(cats).flatMap(entries=>entries.map(e=>({lang,word:e.word,translation:e.translation})))), ...ADVENTURES.flatMap(a=>[...new Map(WORLD_PATHS[a.id].flatMap(p=>turnsForPath(a,p)).map(t=>[t.answer,t])).values()].map(t=>({lang:a.lang,word:t.answer,translation:t.translation}))), ...ADVENTURES.flatMap(a=>WORLD_DISCOVERIES[a.id].map(s=>({lang:a.lang,word:s.word,translation:s.translation})))];
  if (rush) {
    const selected = all.filter(c=>c.lang===lang);
    const shuffled = [...new Map(selected.map(c=>[c.word,c])).values()];
    for(let i=shuffled.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];}
    return shuffled.slice(0,40);
  }
  const due = getAllNotes().filter(isDue).sort((a,b)=>(a.lastSeen??a.firstSeen)-(b.lastSeen??b.firstSeen));
  return due.map(n=>all.find(c=>c.lang===n.lang&&c.word===n.word)).filter((c): c is Card=>!!c).slice(0,20);
}

export default function RecallPage({rush=false}: {rush?:boolean}) {
  const [,navigate] = useLocation();
  const reduced=useReducedMotion();
  const [cards,setCards]=useState(()=>getCards(rush));
  const [started,setStarted]=useState(false);
  const [index,setIndex]=useState(0);
  const [hits,setHits]=useState(0);
  const [answer,setAnswer]=useState('');
  const [result,setResult]=useState<'hit'|'miss'|null>(null);
  const [seconds,setSeconds]=useState(60);
  const checked=useRef(false);
  const deadline=useRef(0);
  const done=started&&(index>=cards.length||(rush&&seconds<=0));
  const card=cards[index];
  const bestKey='lok-lingu-rush-best-'+(localStorage.getItem('lok-lingu-lang')||'es');
  const [best,setBest]=useState(()=>Number(localStorage.getItem(bestKey)||0));
  function start(){setCards(getCards(rush));setIndex(0);setHits(0);setAnswer('');setResult(null);setSeconds(60);checked.current=false;deadline.current=Date.now()+60_000;setStarted(true);}
  useEffect(()=>{
    if(!rush||!started||done)return;
    const t=setInterval(()=>setSeconds(Math.max(0,Math.ceil((deadline.current-Date.now())/1000))),200);
    return()=>clearInterval(t);
  },[rush,started,done]);
  useEffect(()=>{if(rush&&done&&hits>best){setBest(hits);try{localStorage.setItem(bestKey,String(hits));}catch{}}},[rush,done,hits,best]);
  function check(){if(checked.current||!card||!answer.trim()||done||(rush&&Date.now()>=deadline.current))return;checked.current=true;const correct=matchTypedAnswer(answer,card.word)||cards.some(other=>other.lang===card.lang&&other.translation===card.translation&&matchTypedAnswer(answer,other.word));recordAttempt(card.lang,card.word,correct);setResult(correct?'hit':'miss');if(correct)setHits(n=>n+1);}
  function next(){if(!checked.current) return;checked.current=false;setAnswer('');setResult(null);setIndex(n=>n+1);}
  return <main className="max-w-md mx-auto p-4 pb-12 space-y-5">
    <button onClick={()=>navigate('/')} className="flex items-center gap-2 min-h-11 text-sm text-muted-foreground"><ArrowLeft size={17}/> Learning arcade</button>
    <div className="flex items-center gap-3">{rush?<Zap className="text-primary" size={32}/>:<Brain className="text-primary" size={32}/>}<h1 className="text-3xl font-black">{rush?'Lingu Rush':'Memory Vault'}</h1></div>
    <p className="text-sm text-muted-foreground">{rush?'Recall as many words as you can in 60 seconds.':'Revisit words due for spaced review. Type their written form from the translation.'}</p>
    {!started ? <div className="rounded-2xl border border-primary/30 bg-card p-5 space-y-4"><p className="font-bold">{cards.length} {rush?'challenge':'due'} words available</p>{rush&&<p className="text-sm text-muted-foreground">Personal best: {best}</p>}{cards.length?<Button className="w-full" onClick={start}>Start {rush?'challenge':'review'}</Button>:<><p className="text-sm text-muted-foreground">No matching vocabulary is due yet. Play Voice, Draw, or Adventures to build your review history.</p><Button className="w-full" onClick={()=>navigate('/journal')}>Open learning journal</Button></>}</div>
    :done?<div className="rounded-2xl border border-primary/30 bg-card p-5 text-center space-y-4"><h2 className="text-2xl font-black">Session complete</h2><p className="text-4xl font-black text-primary">{hits}</p><p className="text-sm text-muted-foreground">Correct answers · review progress recorded</p><Button className="w-full" onClick={start}><RotateCcw size={16} className="mr-2"/> Replay</Button></div>
    :card&&<><div className="flex items-center justify-between text-xs font-mono"><span>{index+1}/{cards.length} · {hits} correct</span>{rush&&<span className={seconds<10?'text-destructive':'text-primary'}>{seconds}s</span>}</div>
    {rush&&<div className="h-2 rounded-full bg-muted overflow-hidden"><div style={{width:`${seconds/60*100}%`}} className="h-full bg-primary transition-all"/></div>}
    <motion.div key={index} initial={reduced?false:{opacity:0,y:5}} animate={{opacity:1,y:0}} className="rounded-2xl border border-border bg-card p-5 space-y-4"><p className="text-xs tracking-widest uppercase text-primary">{FALLBACK_LANGUAGES.find(l=>l.code===card.lang)?.name??card.lang}</p><p className="text-2xl font-black">{card.translation}</p><label className="text-xs text-muted-foreground">Write the word in the target language</label><Input value={answer} disabled={!!result} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')result?next():check()}} placeholder="Type your answer…"/>{result?<div role="status" className={`text-sm ${result==='hit'?'text-emerald-400':'text-amber-400'}`}>{result==='hit'?<><Check size={16} className="inline"/> Correct!</>:`Answer: ${card.word}`} <Button size="icon" variant="ghost" aria-label="Hear answer" onClick={()=>void speakWord(card.word,card.lang)}><Volume2 size={16}/></Button></div>:null}<Button className="w-full" disabled={!result&&!answer.trim()} onClick={result?next:check}>{result?'Next word':'Check'}</Button></motion.div></>}
  </main>;
}
