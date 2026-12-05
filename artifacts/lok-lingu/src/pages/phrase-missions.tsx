import {useEffect,useRef,useState} from 'react';
import {Link} from 'wouter';
import {ArrowLeft,ArrowRight,Check,Volume2,Map,RotateCcw} from 'lucide-react';
import {FALLBACK_LANGUAGES} from '@/lib/catalog-metadata';
import {MISSIONS,buildMission,readMissionRecords,saveMission,type MissionDefinition,type MissionTurn,type MissionRecord} from '@/lib/phrase-missions';
import {missionDialogue,DIALOGUE_LANGUAGES} from '@/data/mission-dialogues';
import {MissionBackdrop} from '@/components/mission-backdrop';
import {speakWord,toLocale} from '@/lib/speech-utils';
const button='min-h-12 rounded-xl border px-3 py-2 text-sm font-bold hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50';
const primary=button+' bg-primary text-primary-foreground w-full';
const initialLanguage=()=>{try{const v=localStorage.getItem('lok-lingu-lang');return FALLBACK_LANGUAGES.some(l=>l.code===v)?v!:'es';}catch{return 'es';}};
export default function PhraseMissions(){
 const [language,setLanguage]=useState(initialLanguage);
 const [mission,setMission]=useState<MissionDefinition|null>(null);
 const [turns,setTurns]=useState<MissionTurn[]>([]);
 const [step,setStep]=useState(0);
 const [wrong,setWrong]=useState<string[]>([]);
 const [feedback,setFeedback]=useState<'correct'|'revealed'|null>(null);
 const [firstTry,setFirstTry]=useState(0);
 const [completed,setCompleted]=useState(false);
 const [saved,setSaved]=useState(true);
 const [records,setRecords]=useState(()=>readMissionRecords());
 const [notice,setNotice]=useState('');
 const [showNpcEnglish,setShowNpcEnglish]=useState(false);
 const wrongSet=useRef(new Set<string>()),locked=useRef(false);
 const current=turns[step];
 const dialogue=current?missionDialogue(current.correct.id,language):undefined;
 const stop=()=>{window.speechSynthesis?.cancel();setNotice('');};
 useEffect(()=>()=>window.speechSynthesis?.cancel(),[]);
 function start(m:MissionDefinition){
   const next=buildMission(language,m.id);
   if(next.length!==3){setNotice('This scene is not available in this language.');return;}
   stop();setShowNpcEnglish(false);setMission(m);setTurns(next);setStep(0);setWrong([]);setFeedback(null);setFirstTry(0);setCompleted(false);setSaved(true);wrongSet.current.clear();locked.current=false;
 }
 function choose(id:string){
   if(locked.current||!current||wrongSet.current.has(id))return;
   if(id!==current.correct.id){wrongSet.current.add(id);setWrong([...wrongSet.current]);return;}
   locked.current=true;setFeedback('correct');if(wrongSet.current.size===0)setFirstTry(n=>n+1);
 }
 function reveal(){if(locked.current||!current)return;locked.current=true;setFeedback('revealed');}
 function next(){
   if(!locked.current||!mission||!current)return;
   stop();locked.current=false;
   if(step+1===turns.length){
     const result=saveMission(language,mission.id,firstTry);
     setSaved(result.saved);setRecords(r=>({...r,[language+':'+mission.id]:result.record}));setCompleted(true);return;
   }
   wrongSet.current.clear();setWrong([]);setFeedback(null);setShowNpcEnglish(false);setStep(n=>n+1);
 }
 function listen(word:string){
   const base=toLocale(language).toLowerCase().split('-')[0];
   if(!window.speechSynthesis?.getVoices().some(v=>v.lang.toLowerCase().split(/[-_]/)[0]===base)){setNotice('No matching device voice is ready. Reading practice is available.');return;}
   void speakWord(word,language);setNotice('Speech playback requested.');
 }
 function exit(){stop();setMission(null);setCompleted(false);locked.current=false;wrongSet.current.clear();}
 const done=MISSIONS.filter(m=>records[language+':'+m.id]?.completed>0).length;
 return <main className="max-w-2xl mx-auto p-4 pb-12 space-y-5">
 <Link href="/phrases" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"><ArrowLeft size={16}/> Phrasebook</Link>
 <header className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 to-card p-5">
 <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary"><Map size={16}/> LokLingu · guided journeys</p>
 <h1 className="mt-2 text-3xl font-black">Conversation Missions</h1>
 <p className="mt-2 text-sm text-muted-foreground">Step into eight everyday scenes. Choose the right phrase in your language and see the story move forward.</p>
 <p className="mt-3 text-xs text-muted-foreground">English situations scaffold target-language response recognition. Seven languages also have native-language NPC lines with optional English reveal. These are guided practice scenes, not a fluency assessment. Recognition does not raise written mastery. Native-language review pending.</p>
 </header>
 {!mission?<section className="space-y-4">
 <label className="block text-xs font-bold">Learning language<select className="mt-1 w-full min-h-12 rounded-xl border bg-background p-3 text-base" value={language} onChange={e=>{stop();setLanguage(e.target.value);try{localStorage.setItem('lok-lingu-lang',e.target.value);}catch{}}}>{FALLBACK_LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label>
 <p className="text-xs text-muted-foreground">{DIALOGUE_LANGUAGES.includes(language as typeof DIALOGUE_LANGUAGES[number])?'Native NPC dialogue available in all eight scenes (editorial draft).':'Guided English situations with native-language responses.'}</p>
 <div className="rounded-xl border bg-card p-3 flex items-center justify-between"><span className="font-bold">Mission passport</span><span className="text-sm font-mono">{done}/8 completed</span></div>
 <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{MISSIONS.map(m=>{const record:MissionRecord|undefined=records[language+':'+m.id];return <button key={m.id} onClick={()=>start(m)} className="text-left rounded-2xl border bg-card overflow-hidden hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary">
 <div className="aspect-[16/7] overflow-hidden"><MissionBackdrop scene={m.scene} label={m.title+' pixel scene'}/></div>
 <div className="p-3 space-y-1"><div className="flex justify-between gap-2"><h2 className="font-black">{m.title}</h2><span className="text-xs font-bold text-primary">{record?'✓ '+record.best+'/3':'3 turns'}</span></div><p className="text-xs text-muted-foreground">{m.goal}</p><span className="text-xs font-bold text-primary">Enter scene →</span></div></button>})}</div>
 <Link href="/adventures" className={button+' block text-center'}>Explore original pixel-world adventures</Link>
 </section>:completed?<section className="rounded-2xl border border-primary/40 bg-card overflow-hidden">
 <div className="aspect-[16/8]"><MissionBackdrop scene={mission.scene} label={mission.title+' completed'} reaction="happy"/></div>
 <div className="space-y-4 p-5"><p className="font-bold text-primary flex items-center gap-2"><Check size={18}/> Mission complete</p><h2 className="text-2xl font-black">{mission.ending}</h2><p className="text-xl font-black">{firstTry}/3 first-try correct</p><p className="text-xs text-muted-foreground">{saved?'Passport saved on this device.':'Passport could not be saved; this result remains visible.'} Choice recognition is separate from vocabulary mastery.</p><button className={primary} onClick={()=>start(mission)}><RotateCcw size={16} className="inline mr-1"/> Replay mission</button><button className={button+' w-full'} onClick={exit}>Return to mission passport</button><Link href="/phrases" className={button+' block text-center'}>Practice written phrases</Link></div>
 </section>:current&&<section className="rounded-2xl border bg-card overflow-hidden">
 <div className="aspect-[16/8]"><MissionBackdrop scene={mission.scene} label={mission.title+' pixel scene'} reaction={feedback==='correct'?'happy':wrong.length?'retry':'idle'}/></div>
 <div className="space-y-4 p-4">
 <div className="flex justify-between text-xs font-mono text-muted-foreground"><span>Turn {step+1} / 3</span><span>{firstTry} first-try correct</span></div>
 <div className="h-2 rounded-full bg-muted overflow-hidden" role="progressbar" aria-label="Mission progress" aria-valuemin={0} aria-valuemax={3} aria-valuenow={step}><div className="h-full bg-primary motion-safe:transition-[width]" style={{width:step/3*100+'%'}}/></div>
 <div className="rounded-xl bg-background/70 border p-3"><p className="text-xs font-bold text-primary uppercase">{mission.npc} · situation</p><p className="mt-2 font-bold">{current.line}</p></div>
 {dialogue&&<div className="rounded-2xl border border-primary/35 bg-primary/5 p-4 space-y-2"><p className="text-xs font-black uppercase tracking-widest text-primary">{mission.npc} · speaks</p><p lang={language} dir="auto" className="text-lg font-bold leading-relaxed break-words">{dialogue.word}</p><div className="flex flex-wrap gap-2"><button className={button} onClick={()=>listen(dialogue.word)}><Volume2 size={16} className="inline mr-1"/> Listen to NPC</button><button className={button} aria-expanded={showNpcEnglish} onClick={()=>setShowNpcEnglish(v=>!v)}>{showNpcEnglish?'Hide meaning':'Show meaning'}</button></div>{showNpcEnglish&&<p lang="en" className="text-sm text-muted-foreground">{dialogue.english}</p>}</div>}
 <p className="text-xs font-bold text-muted-foreground">Choose a response in {FALLBACK_LANGUAGES.find(l=>l.code===language)?.name}</p>
 <div className="space-y-2">{current.options.map(o=><button key={o.id} lang={language} dir="auto" disabled={!!feedback||wrong.includes(o.id)} onClick={()=>choose(o.id)} className={button+' w-full text-start break-words '+(feedback&&o.id===current.correct.id?'border-emerald-500 bg-emerald-500/10':wrong.includes(o.id)?'border-amber-500/60 bg-amber-500/10':'border-border')}><span>{o.word}</span>{wrong.includes(o.id)&&<span className="block text-xs text-muted-foreground" lang="en" dir="ltr">This means: {o.meaning}</span>}</button>)}</div>
 {feedback?<div className="rounded-xl border border-primary/30 p-3 space-y-3" role="status"><p className="font-bold">{feedback==='correct'?'That fits the situation!':'Response revealed — not a first-try correct answer'}</p><p lang={language} dir="auto" className="text-xl font-black break-words">{current.correct.word}</p><p className="text-sm text-muted-foreground">{current.correct.meaning}</p><div className="grid grid-cols-2 gap-2"><button className={button} onClick={()=>listen(current.correct.word)}><Volume2 size={16} className="inline mr-1"/> Listen</button><button className={primary} onClick={next}>{step===2?'Finish':'Continue'} <ArrowRight size={16} className="inline"/></button></div></div>:<>{wrong.length>0&&<p className="text-sm text-muted-foreground" role="status">{current.hint} Try again.</p>}<button className={button+' w-full'} onClick={reveal}>Reveal response</button></>}
 <button className={button+' w-full'} onClick={exit}>Leave scene</button>
 </div></section>}
 <p role="status" className="text-xs text-muted-foreground">{notice}</p></main>;
}
