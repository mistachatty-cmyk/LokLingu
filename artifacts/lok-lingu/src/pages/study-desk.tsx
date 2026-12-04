import { useMemo, useState } from 'react';
import { Link, useLocation } from 'wouter';
import { FALLBACK_LANGUAGES } from '@/lib/offline-data';
import { getAllNotes } from '@/lib/journal';
import { buildStudyProgress, recommendedTopic, readRoutines, saveRoutines, type StudyRoutine } from '@/lib/study-desk';
import { CUSTOM_SET_KEY, CUSTOM_ORDER_KEY } from '@/lib/wordsets';
import { COUNT_START_KEY } from '@/lib/number-words';
import { getExperience } from '@/lib/experience';
import { getCategoryMeta } from '@/lib/categories';
import { UpdaterGlyph } from '@/components/updater-glyph';
const label=(category:string)=>getCategoryMeta(category)?.label??category;
const langName=(code:string)=>FALLBACK_LANGUAGES.find(l=>l.code===code)?.name??code;
const button='min-h-11 rounded-xl border border-border px-3 py-2 text-sm font-semibold hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary';
function initialLanguage() { try {const saved=localStorage.getItem('lok-lingu-lang');return FALLBACK_LANGUAGES.some(l=>l.code===saved)?saved!:'es';}catch{return 'es';}}
export default function StudyDesk() {
  const [,navigate]=useLocation();
  const [language,setLanguage]=useState(initialLanguage);
  const [routines,setRoutines]=useState(readRoutines);
  const [notice,setNotice]=useState('');
  const [filter,setFilter]=useState<'all'|'due'|'new'>('all');
  const notes=useMemo(()=>getAllNotes(),[]);
  const topics=useMemo(()=>buildStudyProgress(language,notes),[language,notes]);
  const recommendation=recommendedTopic(topics);
  const rows=topics.filter(t=>filter==='all'||(filter==='due'?t.due>0:t.unseen>0));
  const sums=topics.reduce((a,t)=>({total:a.total+t.total,practiced:a.practiced+t.practiced,mastered:a.mastered+t.mastered,due:a.due+t.due}),{total:0,practiced:0,mastered:0,due:0});
  function launch(r:StudyRoutine) {
    try {
      localStorage.setItem('lok-lingu-lang',r.language);
      localStorage.setItem('lok-lingu-cat',r.category);
      localStorage.setItem('lok-lingu-mode',r.mode);
      localStorage.removeItem(CUSTOM_SET_KEY);localStorage.removeItem(CUSTOM_ORDER_KEY);localStorage.removeItem(COUNT_START_KEY);
      navigate(r.mode==='voice'?'/game':'/draw');
    }catch{setNotice('Practice preferences could not be saved on this device. Try the main arcade.');}
  }
  function add(r:StudyRoutine){
    if(routines.some(x=>x.language===r.language&&x.category===r.category&&x.mode===r.mode)){setNotice('This shortcut is already saved.');return;}
    if(routines.length>=12){setNotice('Remove a shortcut before adding another (12 maximum).');return;}
    const next=[...routines,r];if(saveRoutines(next)){setRoutines(next);setNotice('Practice shortcut saved.');}else setNotice('Could not save shortcut on this device.');
  }
  function remove(index:number){const next=routines.filter((_,i)=>i!==index);if(saveRoutines(next)){setRoutines(next);setNotice('Shortcut removed.');}else setNotice('Could not save change.');}
  return <main className="mx-auto max-w-3xl space-y-5 px-4 py-6 pb-12">
    <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"><UpdaterGlyph kind="back" size={16}/> Learning arcade</Link>
    <header className="rounded-3xl border border-primary/30 bg-primary/5 p-5 sm:p-7">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-primary">LokLingu · learning workspace</p>
      <h1 className="mt-3 text-3xl font-black">Study Desk</h1>
      <p className="mt-2 text-sm text-muted-foreground">Pick up where you left off, discover new vocabulary, and launch a practice session. Every learning feature stays free.</p>
      <label className="mt-4 block text-xs font-bold">Your language<select className="mt-1 block min-h-12 w-full rounded-xl border bg-background p-3 text-base" value={language} onChange={e=>setLanguage(e.target.value)}>{FALLBACK_LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{[[sums.total,'Topic entries'],[sums.practiced,'Practiced'],[sums.mastered,'Mastered'],[sums.due,'Due']].map(([count,name])=><div key={name} className="rounded-xl border bg-background/70 p-3"><p className="text-2xl font-black tabular-nums">{count}</p><p className="text-xs text-muted-foreground">{name}</p></div>)}</div>
      <p className="mt-2 text-xs text-muted-foreground">Counts are per topic, so a word in two topics may count twice. Endless numbers are separate.</p>
    </header>
    <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-2"><p className="text-xs uppercase tracking-widest font-bold text-primary">Focused learning</p><h2 className="text-xl font-black">Daily Deck</h2><p className="text-sm text-muted-foreground">Choose 5, 10, or 20 words. Practice due vocabulary, new words, or a personalized mixture.</p><Link href="/study/deck" onClick={()=>{try{localStorage.setItem('lok-lingu-lang',language);}catch{}}} className={button+' block text-center bg-primary text-primary-foreground'}>Build a focused deck</Link></section>
    {recommendation&&<section className="space-y-3 rounded-2xl border border-primary/40 bg-card p-4">
      <p className="text-xs font-bold uppercase tracking-widest text-primary">Suggested next session</p>
      <h2 className="text-2xl font-black">{label(recommendation.category)}</h2>
      <p className="text-sm text-muted-foreground">{recommendation.due?recommendation.due+' words due for review':recommendation.unseen?recommendation.unseen+' new words to explore':'Reinforce familiar vocabulary'} · {langName(language)}</p>
      <div className="grid grid-cols-2 gap-2"><button className="min-h-12 rounded-xl bg-primary px-3 font-bold text-primary-foreground" onClick={()=>launch({language,category:recommendation.category,mode:'voice'})}>Voice · {getExperience('voice')==='classic'?'Classic':'Studio'}</button><button className={button} onClick={()=>launch({language,category:recommendation.category,mode:'draw'})}>Draw · {getExperience('draw')==='classic'?'Classic':'Studio'}</button></div>
      <div className="grid grid-cols-2 gap-2"><button className={button} onClick={()=>add({language,category:recommendation.category,mode:'voice'})}>Save Voice shortcut</button><button className={button} onClick={()=>add({language,category:recommendation.category,mode:'draw'})}>Save Draw shortcut</button></div>
      <div className="flex flex-wrap gap-2"><Link href="/vault" onClick={()=>{try{localStorage.setItem('lok-lingu-lang',language);}catch{}}} className={button}>Memory Vault (all languages)</Link><Link href="/numbers" onClick={()=>{try{localStorage.setItem('lok-lingu-lang',language);}catch{}}} className={button}>Number Lab</Link><Link href="/library" className={button}>LokLibrary</Link><Link href="/phrases" onClick={()=>{try{localStorage.setItem('lok-lingu-lang',language);}catch{}}} className={button}>Phrasebook</Link></div>
    </section>}
    <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-2"><h2 className="text-lg font-black">Practice spaces</h2><p className="text-sm text-muted-foreground">Save named language, topic, Classic/Studio and target preferences for quick practice.</p><Link href="/study/workspaces" className={button+' block text-center'}>Manage workspaces</Link></section>
    <section className="space-y-3 rounded-2xl border bg-card p-4">
      <h2 className="text-lg font-black">Saved routines</h2><p className="text-xs text-muted-foreground">Convenience shortcuts, saved on this device. 12 maximum. No payment required in this preview.</p>
      {!routines.length&&<p className="text-sm text-muted-foreground">Save a suggested session or a topic below.</p>}
      {routines.map((r,i)=><div key={r.language+':'+r.category+':'+r.mode} className="flex flex-wrap items-center gap-2 rounded-xl border p-3"><div className="min-w-0 flex-1"><p className="text-sm font-bold">{label(r.category)}</p><p className="text-xs text-muted-foreground">{langName(r.language)} · {r.mode}</p></div><button className={button} onClick={()=>launch(r)}>Start</button><button className={button} onClick={()=>remove(i)} aria-label={'Remove '+label(r.category)+' '+r.mode+' shortcut'}>Remove</button></div>)}
      <p role="status" className="text-xs text-muted-foreground">{notice}</p>
    </section>
    <section className="space-y-3"><h2 className="text-xl font-black">Vocabulary progress by topic</h2>
      <div className="flex flex-wrap gap-2">{(['all','due','new'] as const).map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)} className={button+(filter===f?' bg-primary/10 border-primary':'')}>{f==='all'?'All topics':f==='due'?'Due for review':'New words'}</button>)}</div>
      {!rows.length&&<p className="rounded-xl border p-4 text-sm text-muted-foreground">No topics match this filter yet.</p>}
      {rows.map(t=><article key={t.category} className="rounded-xl border bg-card p-3 space-y-2"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">{label(t.category)}</h3><span className="text-xs text-muted-foreground">{t.mastered}/{t.total} mastered · {t.due} due</span></div><div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={label(t.category)+' mastery'} aria-valuemin={0} aria-valuemax={t.total} aria-valuenow={t.mastered}><div className="h-full bg-primary" style={{width:(t.mastered/t.total*100)+'%'}}/></div><div className="flex flex-wrap gap-2"><button className={button} onClick={()=>launch({language,category:t.category,mode:'voice'})}>Voice</button><button className={button} onClick={()=>launch({language,category:t.category,mode:'draw'})}>Draw</button><button className={button} onClick={()=>add({language,category:t.category,mode:'voice'})}>Save Voice</button><button className={button} onClick={()=>add({language,category:t.category,mode:'draw'})}>Save Draw</button></div></article>)}
    </section>
  </main>;
}
