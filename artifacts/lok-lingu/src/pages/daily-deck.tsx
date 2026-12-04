import {useEffect,useMemo,useRef,useState} from 'react';
import {Link} from 'wouter';
import {BookOpen,Check,Volume2,RotateCcw,ArrowLeft} from 'lucide-react';
import {FALLBACK_LANGUAGES} from '@/lib/catalog-metadata';
import {getVocabularyReadingHint} from '@/lib/offline-data';
import {getCategoryMeta} from '@/lib/categories';
import {getAllNotes} from '@/lib/journal';
import {buildDailyDeck,summarizeDeck,gradeDailyCard,type DeckCard,type DeckFocus,type DeckSize,type DeckResult} from '@/lib/daily-deck';
import {speakWord,toLocale} from '@/lib/speech-utils';
const control='min-h-12 rounded-xl border border-border px-3 py-2 text-sm font-bold hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50';
const mainButton=control+' bg-primary text-primary-foreground w-full';
const readLanguage=()=>{try{const v=localStorage.getItem('lok-lingu-lang');return FALLBACK_LANGUAGES.some(l=>l.code===v)?v!:'es';}catch{return 'es';}};
const topicName=(c:string)=>getCategoryMeta(c)?.label??c;

export default function DailyDeck(){
  const [language,setLanguage]=useState(readLanguage);
  const [category,setCategory]=useState('all');
  const [focus,setFocus]=useState<DeckFocus>('mixed');
  const [size,setSize]=useState<DeckSize>(10);
  const [notes,setNotes]=useState(getAllNotes);
  const [round,setRound]=useState<DeckCard[]|null>(null);
  const [index,setIndex]=useState(0);
  const [answer,setAnswer]=useState('');
  const [results,setResults]=useState<DeckResult[]>([]);
  const [notice,setNotice]=useState('');
  const [savedAll,setSavedAll]=useState(true);
  const locked=useRef(false);
  const deck=useMemo(()=>buildDailyDeck(language,category,focus,size,notes),[language,category,focus,size,notes]);
  const selected=FALLBACK_LANGUAGES.find(l=>l.code===language);
  const card=round?.[index];
  const feedback=results[index];
  const reading=card?(card.pronunciation??getVocabularyReadingHint(language,card.word)):undefined;
  const summary=summarizeDeck(results);
  const stop=()=>{window.speechSynthesis?.cancel();setNotice('');};
  useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
  function listen(word:string){
    if(!window.speechSynthesis?.getVoices().some(v=>v.lang.toLowerCase().split(/[-_]/)[0]===toLocale(language).toLowerCase().split('-')[0])){
      setNotice('No matching device voice is ready. Written practice is available.');return;
    }
    void speakWord(word,language);setNotice('Speech playback requested.');
  }
  function start(cards:DeckCard[]){
    if(!cards.length)return;
    stop();locked.current=false;setRound(cards);setIndex(0);setAnswer('');setResults([]);setSavedAll(true);
  }
  function submit(reveal=false){
    if(locked.current||!card||(!reveal&&!answer.trim()))return;
    locked.current=true;
    const graded=gradeDailyCard(language,card,reveal?null:answer);
    if(!graded){locked.current=false;return;}
    if(!graded.saved)setSavedAll(false);
    if(graded.result.outcome!=='revealed')setNotes(getAllNotes());
    setResults(previous=>[...previous,graded.result]);
  }
  function next(){
    if(!locked.current)return;
    stop();locked.current=false;setIndex(i=>i+1);setAnswer('');
  }
  function exit(){stop();locked.current=false;setRound(null);setNotes(getAllNotes());}
  return <main className="max-w-2xl mx-auto space-y-5 px-4 py-6 pb-12">
    <Link href="/study" className="inline-flex items-center gap-2 min-h-11 text-sm text-muted-foreground"><ArrowLeft size={16}/> Study Desk</Link>
    <header className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 to-card p-5 sm:p-7">
      <p className="flex items-center gap-2 text-xs uppercase tracking-[.15em] font-bold text-primary"><BookOpen size={16}/> Personal practice</p>
      <h1 className="mt-3 text-3xl font-black">Daily Deck</h1>
      <p className="mt-2 text-sm text-muted-foreground">Build a short, focused session from real vocabulary. Review overdue words first, learn new ones, or mix both. Your scored attempts feed the shared review history.</p>
      <p className="mt-3 text-xs text-muted-foreground">No daily lockout or paid access. Number practice is separate in Number Lab. Editorial vocabulary is pending native-language review.</p>
    </header>
    {!round?<section className="space-y-4 rounded-2xl border bg-card p-4">
      <h2 className="font-black text-lg">Build your deck</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block text-xs font-bold">Language<select value={language} onChange={e=>{stop();setLanguage(e.target.value);setCategory('all');try{localStorage.setItem('lok-lingu-lang',e.target.value);}catch{}}} className="mt-1 block w-full min-h-12 rounded-xl border bg-background p-3 text-base">{FALLBACK_LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label>
        <label className="block text-xs font-bold">Topic<select value={category} onChange={e=>setCategory(e.target.value)} className="mt-1 block w-full min-h-12 rounded-xl border bg-background p-3 text-base"><option value="all">All vocabulary topics</option>{selected?.categories.filter(c=>c!=='numbers').map(c=><option key={c} value={c}>{topicName(c)}</option>)}</select></label>
      </div>
      <fieldset className="space-y-2"><legend className="text-xs font-bold">Session focus</legend><div className="grid grid-cols-3 gap-2">{(['mixed','due','new'] as const).map(f=><button key={f} aria-pressed={focus===f} className={control+(focus===f?' border-primary bg-primary/10':'')} onClick={()=>setFocus(f)}>{f==='mixed'?'Balanced':f==='due'?'Due only':'New only'}</button>)}</div></fieldset>
      <fieldset className="space-y-2"><legend className="text-xs font-bold">Session length</legend><div className="grid grid-cols-3 gap-2">{([5,10,20] as const).map(n=><button key={n} aria-pressed={size===n} className={control+(size===n?' border-primary bg-primary/10':'')} onClick={()=>setSize(n)}>{n} words</button>)}</div></fieldset>
      <div className="rounded-xl border bg-background p-3 space-y-2"><p className="font-bold">{deck.length} words ready</p><div className="flex flex-wrap gap-3 text-xs text-muted-foreground"><span>{deck.filter(c=>c.kind==='due').length} due</span><span>{deck.filter(c=>c.kind==='new').length} new</span><span>{deck.filter(c=>c.kind==='familiar').length} familiar</span></div>{!deck.length&&<p className="text-xs">Nothing matches this selection. Try Balanced, New only, or a different topic.</p>}</div>
      <button className={mainButton} disabled={!deck.length} onClick={()=>start(deck)}>Start focused practice</button>
      <Link href="/numbers" className={control+' block text-center'}>Open Number Lab instead</Link>
    </section>:card?<section className="space-y-4 rounded-2xl border border-primary/30 bg-card p-4">
      <div className="flex justify-between text-xs font-mono text-muted-foreground"><span>{index+1} / {round.length}</span><span>{summary.correct} correct</span></div>
      <div role="progressbar" aria-label="Deck completion" aria-valuemin={0} aria-valuemax={round.length} aria-valuenow={index} className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary motion-safe:transition-[width]" style={{width:index/round.length*100+'%'}}/></div>
      <div className="flex flex-wrap items-center gap-2 text-xs font-bold"><span className="rounded-full bg-primary/10 text-primary px-3 py-1">{card.kind==='due'?'Due for review':card.kind==='new'?'New vocabulary':'Refresher'}</span><span className="text-muted-foreground">{topicName(card.category)} · {selected?.name}</span></div>
      <h2 className="text-3xl font-black break-words">{card.translation}</h2>
      <label className="block text-xs font-bold">Write the taught word<input value={answer} onChange={e=>setAnswer(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!feedback)submit();}} disabled={!!feedback} className="mt-1 block w-full min-h-12 rounded-xl border bg-background p-3 text-base" lang={language} dir="auto" autoComplete="off" autoCapitalize="none" placeholder="Type in your learning language"/></label>
      {!feedback?<div className="grid grid-cols-2 gap-2"><button className={mainButton} disabled={!answer.trim()} onClick={()=>submit()}>Check answer</button><button className={control} onClick={()=>submit(true)}>Reveal &amp; learn</button></div>:<div className={'space-y-3 rounded-xl border p-3 '+(feedback.outcome==='correct'?'border-emerald-500/50':'border-border')}><p role="status" className="font-bold flex items-center gap-2">{feedback.outcome==='correct'?<><Check size={18}/> Correct!</>:feedback.outcome==='incorrect'?'Compare the taught word':'Revealed — not scored'}</p><p className="text-2xl font-black break-words" lang={language} dir="auto">{card.word}</p>{reading&&<p className="text-xs text-muted-foreground">Reading guide: {reading}</p>}<p className="text-xs text-muted-foreground">Other correct translations can exist; this deck checks the taught form.</p><div className="grid grid-cols-2 gap-2"><button className={control+' flex items-center justify-center gap-2'} onClick={()=>listen(card.word)}><Volume2 size={16}/> Listen</button><button className={mainButton} onClick={next}>Continue</button></div></div>}
      <button className={control+' w-full'} onClick={exit}>End practice</button>
    </section>:<section className="space-y-4 rounded-2xl border border-primary/30 bg-card p-4">
      <h2 className="text-2xl font-black">Deck complete</h2><p className="text-3xl font-black text-primary">{summary.correct}/{summary.attempted} correct</p><p className="text-sm text-muted-foreground">{summary.revealed} revealed without scoring · {savedAll?'Scored attempts saved to review history.':'Some attempts could not be saved on this device.'}</p>
      {summary.retry.length>0&&<><h3 className="font-bold">Words to revisit</h3><div className="space-y-2">{summary.retry.map(c=><div key={c.word} className="rounded-xl border p-3"><p className="font-bold" lang={language} dir="auto">{c.word}</p><p className="text-xs text-muted-foreground">{c.translation}</p></div>)}</div><button className={mainButton+' flex items-center justify-center gap-2'} onClick={()=>start(summary.retry)}><RotateCcw size={16}/> Retry missed and revealed</button></>}
      <button className={control+' w-full'} onClick={exit}>Build another deck</button><Link href="/study" className={control+' block text-center'}>Return to Study Desk</Link>
    </section>}
    <p role="status" className="text-xs text-muted-foreground">{notice}</p>
  </main>;
}
