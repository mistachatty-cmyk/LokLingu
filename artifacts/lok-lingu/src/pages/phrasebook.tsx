import { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'wouter';
import { FALLBACK_LANGUAGES } from '@/lib/offline-data';
import { CONTEXTS,getPhraseDeck } from '@/lib/phrasebook';
import { type PhraseContext } from '@/data/practical-phrases';
import { getAllNotes,getWordNote } from '@/lib/journal';
import { recordAttempt,boxOf,isDue } from '@/lib/review';
import { matchTypedAnswer,speakWord,toLocale } from '@/lib/speech-utils';
import { UpdaterGlyph } from '@/components/updater-glyph';
const button='min-h-12 rounded-xl border border-border px-3 py-2 text-sm font-bold hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50';
function initialLanguage(){try{const v=localStorage.getItem('lok-lingu-lang');return FALLBACK_LANGUAGES.some(l=>l.code===v)?v!:'es';}catch{return 'es';}}
export default function Phrasebook(){
  const [language,setLanguage]=useState(initialLanguage);
  const [context,setContext]=useState<PhraseContext>('conversation');
  const [round,setRound]=useState<ReturnType<typeof getPhraseDeck>|null>(null);
  const [index,setIndex]=useState(0);
  const [answer,setAnswer]=useState('');
  const [feedback,setFeedback]=useState<'correct'|'incorrect'|'revealed'|null>(null);
  const [score,setScore]=useState(0);
  const [attempts,setAttempts]=useState(0);
  const [savedAll,setSavedAll]=useState(true);
  const [notice,setNotice]=useState('');
  const [notes,setNotes]=useState(()=>getAllNotes());
  const locked=useRef(false);
  const deck=useMemo(()=>getPhraseDeck(language,context),[language,context]);
  const current=round?.[index];
  const noteByWord=useMemo(()=>new Map(notes.filter(n=>n?.lang===language&&typeof n.word==='string').map(n=>[n.word,n])),[notes,language]);
  const mastery=deck.filter(p=>boxOf(noteByWord.get(p.word)??null)===4).length;
  const due=deck.filter(p=>{const n=noteByWord.get(p.word);return !!n&&n.attempts>0&&isDue(n);}).length;
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  const stop=()=>{window.speechSynthesis?.cancel();setNotice('');};
  function start(){stop();setRound([...deck].sort((a,b)=>Number(!!noteByWord.get(b.word)&&isDue(noteByWord.get(b.word)!))-Number(!!noteByWord.get(a.word)&&isDue(noteByWord.get(a.word)!))));setIndex(0);setScore(0);setAttempts(0);setSavedAll(true);setAnswer('');setFeedback(null);locked.current=false;}
  function check(){if(!current||locked.current||!answer.trim())return;locked.current=true;const correct=matchTypedAnswer(answer,current.word);const before=getWordNote(language,current.word)?.attempts??0;recordAttempt(language,current.word,correct);if((getWordNote(language,current.word)?.attempts??0)!==before+1)setSavedAll(false);setNotes(getAllNotes());setScore(n=>n+Number(correct));setAttempts(n=>n+1);setFeedback(correct?'correct':'incorrect');}
  function next(){if(!locked.current)return;stop();locked.current=false;setAnswer('');setFeedback(null);setIndex(i=>i+1);}
  function listen(word:string){const locale=toLocale(language).split('-')[0].toLowerCase();if(!window.speechSynthesis?.getVoices().some(v=>v.lang.toLowerCase().split(/[-_]/)[0]===locale)){setNotice('No matching device voice is ready. You can still read and practice.');return;}setNotice('Speech playback requested. Device voices may vary.');void speakWord(word,language);}
  return <main className="mx-auto max-w-2xl space-y-5 px-4 py-6 pb-12">
    <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"><UpdaterGlyph kind="back" size={16}/> Learning arcade</Link>
    <header className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 to-card p-5 sm:p-7">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">LokLingu · everyday language</p>
      <h1 className="mt-3 text-3xl font-black">Phrasebook</h1>
      <p className="mt-2 text-sm text-muted-foreground">Learn a phrase in context, listen, then practice recalling it. Eight everyday scenes, 48 core phrases, 17 languages.</p>
      <label className="mt-4 block text-xs font-bold">Learning language<select disabled={!!round} value={language} onChange={e=>{stop();setLanguage(e.target.value);}} className="mt-1 block min-h-12 w-full rounded-xl border bg-background p-3 text-base">{FALLBACK_LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label>
      <p className="mt-3 text-xs text-muted-foreground">Editorial draft: forms use a mixture of polite and familiar everyday registers. Gender, dialect and pronouns may require adaptation. Native-language review pending.</p>
    </header>
    {!round?<><Link href="/phrases/missions" onClick={()=>{try{localStorage.setItem('lok-lingu-lang',language);}catch{}}} className="block rounded-2xl border border-primary/30 bg-primary/5 p-4 hover:border-primary"><span className="block font-black">Conversation Missions</span><span className="block text-sm text-muted-foreground">Eight pixel-scene guided response exercises in all 17 languages.</span></Link><section className="grid grid-cols-2 gap-2" aria-label="Choose a situation">{CONTEXTS.map(c=><button key={c.id} aria-pressed={context===c.id} onClick={()=>{stop();setContext(c.id);}} className={'min-h-24 rounded-2xl border p-3 text-left '+(c.id===context?'border-primary bg-primary/10':'bg-card')}><span className="block text-sm font-black">{c.title}</span><span className="mt-1 block text-xs text-muted-foreground">{c.description}</span></button>)}</section>
    <section className="rounded-2xl border bg-card p-4 space-y-3"><div className="flex flex-wrap justify-between gap-2"><h2 className="text-lg font-black">{CONTEXTS.find(c=>c.id===context)?.title}</h2><span className="text-xs text-muted-foreground">{mastery}/{deck.length} mastered · {due} due</span></div>
    <button onClick={start} disabled={!deck.length} className={button+' w-full bg-primary text-primary-foreground'}>Practice these phrases</button>
    {deck.map(p=><article key={p.id} className="rounded-xl border p-3"><p className="text-xs text-muted-foreground">{p.meaning}</p><p className="mt-1 font-bold break-words" lang={language} dir="auto">{p.word}</p><button className={button+' mt-2'} onClick={()=>listen(p.word)}>Listen</button></article>)}
    </section></>:<section className="rounded-2xl border border-primary/30 bg-card p-4 space-y-4">
      {current?<><p className="text-xs font-bold uppercase tracking-widest text-primary">Phrase {index+1} / {round.length}</p><div className="h-2 rounded-full bg-muted overflow-hidden" role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={index}><div className="h-full bg-primary" style={{width:(index/round.length*100)+'%'}}/></div>
      <h2 className="text-2xl font-black">{current.meaning}</h2><label className="block text-xs font-bold">Write the phrase<input value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')check();}} disabled={!!feedback} autoComplete="off" dir="auto" className="mt-2 block w-full min-h-12 rounded-xl border bg-background p-3 text-base"/></label>
      {!feedback?<div className="grid grid-cols-2 gap-2"><button className={button+' bg-primary text-primary-foreground'} disabled={!answer.trim()} onClick={check}>Check</button><button className={button} onClick={()=>{locked.current=true;setFeedback('revealed');}}>Reveal</button></div>:<div className="space-y-3 rounded-xl border p-3"><p role="status" className="font-bold">{feedback==='correct'?'Correct!':feedback==='incorrect'?'Compare the taught phrase':'Revealed — not scored'}</p><p className="text-sm text-muted-foreground">Other valid phrasings may exist; this exercise checks the taught wording.</p><p lang={language} dir="auto" className="font-bold break-words">{current.word}</p><div className="grid grid-cols-2 gap-2"><button className={button} onClick={()=>listen(current.word)}>Listen</button><button className={button+' bg-primary text-primary-foreground'} onClick={next}>Continue</button></div></div>}</>:<><h2 className="text-2xl font-black">Session complete</h2><p className="text-lg font-bold">{score}/{attempts} correct · {round.length-attempts} revealed</p><p className="text-sm text-muted-foreground">{savedAll?'Scored attempts were saved into your existing vocabulary review history.':'Some attempts could not be saved on this device. Session results remain visible.'}</p></>}
      <button onClick={()=>{stop();setRound(null);}} className={button+' w-full'}>{current?'End practice':'Back to Phrasebook'}</button>
    </section>}
    <p role="status" className="text-xs text-muted-foreground">{notice}</p>
  </main>;
}
