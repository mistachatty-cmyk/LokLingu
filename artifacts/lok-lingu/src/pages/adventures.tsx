import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Volume2, Sparkles, MapPin, Trophy, Compass, BookOpen, Backpack, MessageCircle, RotateCcw } from 'lucide-react';
import { ADVENTURES, type Adventure } from '@/data/adventures';
import { WORLD_PATHS, turnsForPath, type WorldPath } from '@/data/world-paths';
import { readPassport, completeVisit, savePassport, type WorldDifficulty } from '@/lib/world-progress';
import { PixelScene, LocalPortrait } from '@/components/pixel-scene';
import { WorldSouvenir } from '@/components/world-souvenir';
import { WorldVoiceAnswer } from '@/components/world-voice-answer';
import { WorldAtlas } from '@/components/world-atlas';
import { WorldExplorer } from '@/components/world-explorer';
import { WORLD_DISCOVERIES, readDiscoveries, discover, saveDiscoveries, discoveryCount } from '@/data/world-discoveries';
import { Button } from '@/components/ui/button';
import { speakWord, matchTypedAnswer, normalize } from '@/lib/speech-utils';
import { Input } from '@/components/ui/input';
import { getWorldCoach } from '@/lib/world-coach';
import { recordAttempt } from '@/lib/review';

const PALETTES = [{name:'Teal', color:'#68b7bd'}, {name:'Rose',color:'#d77b91'}, {name:'Gold',color:'#d3a45c'}, {name:'Lavender',color:'#9a8bd1'}];
const TOTAL_PATHS = ADVENTURES.reduce((n,a)=>n+WORLD_PATHS[a.id].length,0);
const TOTAL_DISCOVERIES = ADVENTURES.reduce((n,a)=>n+WORLD_DISCOVERIES[a.id].length,0);
function getColor() {
  try { const saved = localStorage.getItem('lok-lingu-world-avatar'); return PALETTES.find(p=>p.name===saved)?.color ?? PALETTES[0].color; } catch { return PALETTES[0].color; }
}
export default function AdventuresPage() {
  const [, navigate] = useLocation();
  const reduce = useReducedMotion();
  const [coach] = useState(getWorldCoach);
  const [passport, setPassport] = useState(readPassport);
  const [discoveries, setDiscoveries] = useState(readDiscoveries);
  const [adventure, setAdventure] = useState<Adventure | null>(null);
  const [path, setPath] = useState<WorldPath | null>(null);
  const [difficulty, setDifficulty] = useState<WorldDifficulty>('guided');
  const [responseStyle, setResponseStyle] = useState<'choices'|'typed'|'voice'>('choices');
  const [speechActive,setSpeechActive]=useState(false);
  const [typed, setTyped] = useState('');
  const [choiceFallback, setChoiceFallback] = useState(false);
  const [view, setView] = useState<'destinations'|'passport'|'atlas'>('destinations');
  const [language, setLanguage] = useState('all');
  const [playerColor, setPlayerColor] = useState(getColor);
  const [playerX, setPlayerX] = useState(20);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState(true);
  const [assisted, setAssisted] = useState(false);
  const [hint, setHint] = useState(false);
  const [seed, setSeed] = useState(0);
  const chooseLock = useRef(false);
  const attempted = useRef(new Set<string>());
  const routesFound = ADVENTURES.reduce((n,a)=>n+WORLD_PATHS[a.id].filter(p=>passport[a.id]?.paths.includes(p.id)).length,0);
  const visited = ADVENTURES.filter(a=>passport[a.id]?.stars>0).length;
  function learnLandmark(id: string) {
    if (!adventure) return false;
    const updated=discover(discoveries,adventure.id,id);
    setDiscoveries(updated);
    return saveDiscoveries(updated);
  }
  function chooseColor(color: string, name: string) { setPlayerColor(color); try { localStorage.setItem('lok-lingu-world-avatar',name); } catch {} }
  function arrive(a: Adventure) { setAdventure(a); setPath(null); setFinished(false); setChoice(null); setPlayerX(20); }
  function start(p: WorldPath) {
    setSpeechActive(false);setPath(p);setStep(0);setChoice(null);setTyped('');setChoiceFallback(false);setWrong([]);setMistakes(0);setFinished(false);setHint(false);setAssisted(false);setSaved(true);setPlayerX(80);
    setSeed(Math.floor(Math.random()*3));chooseLock.current=false;attempted.current.clear();
  }
  const turns = adventure && path ? turnsForPath(adventure,path) : [];
  const turn = turns[step];
  const correct = !!turn && choice === turn.answer;
  function select(value: string, fromTyping = false) {
    if (!adventure || !turn || chooseLock.current || finished) return;
    const normalized = fromTyping ? normalize(value) : value;
    const key = (fromTyping?'typed:':'choice:')+normalized;
    if (!normalized || attempted.current.has(key)) return;
    attempted.current.add(key);
    const hit = fromTyping ? [turn.answer,...(turn.alternates??[])].some(expected=>matchTypedAnswer(value,expected)) : value === turn.answer;
    setChoice(hit?turn.answer:value);
    recordAttempt(adventure.lang, turn.answer, hit);
    if (hit) chooseLock.current = true;
    else {setMistakes(n=>n+1);if(!fromTyping)setWrong(v=>[...v,value]);}
  }
  function next() {
    if (!adventure || !path || !chooseLock.current || finished) return;
    chooseLock.current = false;attempted.current.clear();
    if (step+1 === turns.length) {
      const updated = completeVisit(passport,adventure.id,path.id,mistakes,difficulty,assisted);
      setPassport(updated);setSaved(savePassport(updated));setFinished(true);
    } else {setStep(n=>n+1);setChoice(null);setWrong([]);setHint(false);setTyped('');setChoiceFallback(false);}
  }
  function revealHint() { if (!hint && difficulty==='immersion') setAssisted(true); setHint(v=>!v); }
  function showChoices() { setChoice(null);setChoiceFallback(true);if(difficulty==='immersion')setAssisted(true); }
  function leave() { setAdventure(null);setPath(null);setFinished(false); }
  if (!adventure) return <main className="mx-auto max-w-2xl p-4 pb-24 space-y-5">
    <button className="flex items-center gap-2 text-sm text-muted-foreground min-h-11" onClick={()=>navigate('/')}><ArrowLeft size={17}/> Learning arcade</button>
    <header className="relative overflow-hidden rounded-2xl border border-primary/30 bg-card">
      <div className="h-36 sm:h-48 relative"><PixelScene scene="market" label="A welcoming pixel market" playerX={26} playerColor={playerColor}/><div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"/><div className="absolute bottom-3 left-4 text-white"><div className="flex items-center gap-2 text-amber-200 text-[10px] font-bold tracking-[.22em] uppercase"><Compass size={15}/> Lok Worlds · Chapter 02</div><h1 className="text-2xl sm:text-3xl font-black mt-1">Conversation Adventures</h1></div></div>
      <div className="p-4 space-y-3"><p className="text-sm text-muted-foreground">Discover objects, meet locals, choose your story and bring home a memory. Each visit teaches a real conversation.</p>
      <div className="grid grid-cols-2 gap-2"><div className="rounded-xl border border-border bg-background/60 p-3"><span className="text-xs text-muted-foreground">Destinations visited</span><p className="font-black text-2xl">{visited}<span className="text-sm text-muted-foreground">/{ADVENTURES.length}</span></p></div><div className="rounded-xl border border-border bg-background/60 p-3"><span className="text-xs text-muted-foreground">Souvenirs collected</span><p className="font-black text-2xl text-primary">{routesFound}<span className="text-sm text-muted-foreground">/{TOTAL_PATHS}</span></p></div></div>
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground"><span>Field notebook</span><span className="font-semibold text-primary">{discoveryCount(discoveries)}/{TOTAL_DISCOVERIES} discoveries</span></div><div className="h-1.5 bg-muted rounded-full overflow-hidden"><div className="h-full bg-primary" style={{width:`${routesFound/TOTAL_PATHS*100}%`}}/></div></div>
    </header>
    <button className="block w-full rounded-2xl border border-primary/30 bg-primary/5 p-4 text-left hover:border-primary focus-visible:ring-2 focus-visible:ring-primary" onClick={()=>navigate('/phrases/missions')}><span className="block font-black">Conversation Missions</span><span className="block text-xs text-muted-foreground">Eight guided scenes in all 17 languages · practice real-world responses.</span></button>
    <div className="grid grid-cols-3 gap-2" role="group" aria-label="World views">
      <Button variant={view==='destinations'?'default':'outline'} className="px-1 text-xs min-h-11" aria-pressed={view==='destinations'} onClick={()=>setView('destinations')}><MapPin size={15}/> Worlds</Button>
      <Button variant={view==='atlas'?'default':'outline'} className="px-1 text-xs min-h-11" aria-pressed={view==='atlas'} onClick={()=>setView('atlas')}><Compass size={16}/> Atlas</Button>
      <Button variant={view==='passport'?'default':'outline'} className="px-1 text-xs min-h-11" aria-pressed={view==='passport'} onClick={()=>setView('passport')}><Backpack size={16}/> Passport</Button>
    </div>
    {view==='atlas'?<WorldAtlas passport={passport} onArrive={arrive}/>:view==='passport'?<section className="space-y-3"><h2 className="text-xl font-black">Your travel collection</h2><p className="text-xs text-muted-foreground">Replay routes for souvenirs, or explore objects to fill your field notebook. No destination is locked.</p>
      {ADVENTURES.map(a=><div key={a.id} className="rounded-xl bg-card border border-border p-3 space-y-2">
        <div className="flex items-center justify-between gap-2"><div><h3 className="font-bold">{a.place}</h3><p className="text-xs text-muted-foreground">{a.npc} · {passport[a.id]?.visits ? passport[a.id].visits>1?'Familiar face':'Met once':'Not yet met'}</p></div><span className="text-amber-400 text-xs" aria-label={`${passport[a.id]?.stars??0} stars`}>{'★'.repeat(passport[a.id]?.stars??0)}{'☆'.repeat(3-(passport[a.id]?.stars??0))}</span></div>
        {WORLD_PATHS[a.id].map(p=>{const collected=passport[a.id]?.paths.includes(p.id);return <div key={p.id} className="flex items-center gap-2 bg-background/60 rounded-lg p-2"><WorldSouvenir icon={p.icon} collected={collected}/><div className="flex-1 min-w-0"><p className="text-sm font-semibold">{p.souvenir}</p><p className="text-xs text-muted-foreground">{collected?passport[a.id]?.immersionPaths.includes(p.id)?'Immersion stamp earned':'Collected': 'Not collected'}</p></div>{collected&&<Check size={16} className="text-emerald-500"/>}</div>})}
        <div className="border-t border-border pt-2 space-y-1"><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Field notebook</p>{WORLD_DISCOVERIES[a.id].map(s=><div key={s.id} className="flex gap-2 items-center text-xs"><span className="flex-1">{discoveries[a.id]?.includes(s.id)?<><b lang={a.lang}>{s.word}</b> · {s.translation}</>:s.object}</span>{discoveries[a.id]?.includes(s.id)?<Button size="icon" variant="ghost" aria-label={`Hear ${s.word}`} onClick={()=>void speakWord(s.word,a.lang)}><Volume2 size={15}/></Button>:<span className="text-muted-foreground">Undiscovered</span>}</div>)}</div>
        <Button variant="outline" className="w-full" onClick={()=>arrive(a)}>Visit {a.npc} <ArrowRight size={14}/></Button>
      </div>)}
    </section>:<>
    <section className="rounded-xl border border-border bg-card p-3 space-y-3">
      <div><h2 className="font-bold text-sm">Travel style</h2><p className="text-xs text-muted-foreground">Guided shows translations. Immersion lets you reveal help when needed.</p></div>
      <div className="grid grid-cols-2 gap-2">{(['guided','immersion'] as const).map(d=><Button key={d} variant={difficulty===d?'default':'outline'} aria-pressed={difficulty===d} onClick={()=>setDifficulty(d)}>{d==='guided'?<BookOpen size={14}/>:<Compass size={14}/>} {d==='guided'?'Guided':'Immersion'}</Button>)}</div>
      <div className="border-t border-border pt-3 space-y-2"><p className="text-sm font-semibold">Answer style</p><div className="grid grid-cols-1 sm:grid-cols-3 gap-2">{(['choices','typed','voice'] as const).map(style=><Button key={style} variant={responseStyle===style?'default':'outline'} className="min-h-11" aria-pressed={responseStyle===style} onClick={()=>setResponseStyle(style)}>{style==='choices'?'Choose a phrase':style==='typed'?'Type the phrase':'Speak a phrase'}</Button>)}</div><p className="text-xs text-muted-foreground">{responseStyle==='typed'?'Practice writing the exact target phrase; you can switch to choices anytime.':responseStyle==='voice'?'Try one spoken response at a time. If recognition fails, try again or choose a phrase.':'Learn with multiple-choice conversation replies.'}</p></div>
      <div className="flex items-center justify-between gap-2 flex-wrap"><span className="text-sm font-semibold">Traveler outfit</span><div className="flex gap-2">{PALETTES.map(p=><button key={p.name} aria-label={`${p.name} outfit`} aria-pressed={playerColor===p.color} onClick={()=>chooseColor(p.color,p.name)} className={`w-11 h-11 rounded-lg grid place-items-center border-2 ${playerColor===p.color?'border-primary':'border-transparent'}`} style={{background:p.color}}>{playerColor===p.color&&<Check size={17} color="#222033"/>}</button>)}</div></div>
    </section>
    <div className="flex items-center gap-2 flex-wrap" role="group" aria-label="Filter destinations">{['all','es','fr','ja'].map(l=><Button key={l} size="sm" variant={language===l?'default':'outline'} aria-pressed={language===l} onClick={()=>setLanguage(l)}>{({all:'All',es:'Spanish',fr:'French',ja:'Japanese'})[l]}</Button>)}</div>
    <div className="grid sm:grid-cols-2 gap-3">
      {ADVENTURES.filter(a=>language==='all'||language===a.lang).map(a=><motion.button key={a.id} whileTap={reduce?undefined:{scale:.98}} onClick={()=>arrive(a)} className="text-left rounded-xl overflow-hidden border border-border bg-card hover:border-primary/60 focus-visible:ring-2 focus-visible:ring-primary">
        <div className="aspect-[16/9] relative overflow-hidden"><PixelScene scene={a.scene} label={a.place}/><span className="absolute top-2 left-2 rounded bg-black/75 text-white px-2 py-1 text-[10px] font-bold">{a.language}</span>{passport[a.id]?.stars>0 && <span className="absolute right-2 top-2 bg-black/75 text-amber-300 px-2 py-1 rounded text-xs">{'★'.repeat(passport[a.id].stars)}</span>}</div>
        <div className="p-3 space-y-1"><div className="text-[10px] uppercase tracking-wider text-primary">{a.place}</div><div className="flex items-center justify-between gap-2"><h2 className="font-bold">{a.title}</h2><ArrowRight size={16}/></div><p className="text-xs text-muted-foreground">{a.description}</p><p className="text-[11px] text-primary font-semibold">{WORLD_PATHS[a.id].filter(p=>passport[a.id]?.paths.includes(p.id)).length}/{WORLD_PATHS[a.id].length} stories discovered · {discoveries[a.id]?.length??0}/{WORLD_DISCOVERIES[a.id].length} landmarks</p></div>
      </motion.button>)}
    </div></>}
  </main>;
  const options = turn ? [...turn.choices] : [];
  if (turn) options.splice((step+seed)%3,0,turn.answer);
  const atLocal = playerX === 80;
  return <main className="mx-auto max-w-lg p-4 pb-24 space-y-4">
    <div className="flex items-center justify-between gap-2">
      <button className="flex items-center gap-2 text-sm text-muted-foreground min-h-11" onClick={leave}><ArrowLeft size={17}/> Worlds</button>
      <span className="text-xs font-mono text-primary">{adventure.language} · {path?`${Math.min(step+1,turns.length)}/${turns.length}`: 'Arrival'}</span>
    </div>
    {path?<div className="rounded-2xl border border-border overflow-hidden bg-card">
      <div className="aspect-[16/9] relative"><PixelScene scene={adventure.scene} label={adventure.place} active={atLocal} playerX={playerX} playerColor={playerColor} animateTraveler={!reduce} reaction={correct||finished?'happy':choice?'retry':'idle'}/><div className="absolute top-2 left-2 bg-black/75 rounded px-2 py-1 text-white text-xs">{adventure.place}</div></div>
      <div className="flex gap-1 p-2" aria-label={`Turn ${step+1} of ${turns.length}`}>{turns.map((_,i)=><div key={i} className={`h-1.5 flex-1 rounded-full ${finished||i<step?'bg-emerald-500':i===step?'bg-primary':'bg-muted'}`}/>)}</div>
    </div>:<WorldExplorer key={adventure.id} adventure={adventure} playerColor={playerColor} playerX={playerX} onMove={setPlayerX} collected={discoveries[adventure.id]??[]} onDiscover={learnLandmark}/>}
    {!path?<section className="space-y-3"><div className="rounded-2xl border border-border bg-card p-4 space-y-2"><p className="text-xs font-bold uppercase tracking-wider text-primary"><MessageCircle size={14} className="inline mr-1"/> {adventure.npc}</p><h1 className="text-xl font-black">{passport[adventure.id]?.visits?'Welcome back, traveler!':adventure.title}</h1><p className="text-sm text-muted-foreground">{'Pick a story whenever you’re ready. You can explore the room or start the conversation immediately.'}</p></div>
      {WORLD_PATHS[adventure.id].map(p=><button key={p.id} onClick={()=>start(p)} className="flex w-full items-center text-left gap-3 border border-border rounded-xl p-3 bg-card hover:border-primary/60 disabled:opacity-50 disabled:cursor-not-allowed"><WorldSouvenir icon={p.icon}/><div className="flex-1"><p className="font-bold">{p.title}</p><p className="text-xs text-muted-foreground">{p.description}</p><p className="text-[10px] text-primary mt-1">{passport[adventure.id]?.paths.includes(p.id)?'Collected · replay anytime':'New story'}</p></div><ArrowRight size={17}/></button>)}
      </section>:
    <AnimatePresence mode="wait">
      {finished ? <motion.section key="complete" initial={reduce?false:{opacity:0}} animate={{opacity:1}} className="rounded-2xl border border-primary/30 bg-card p-5 text-center space-y-4">
        <Trophy className="mx-auto text-amber-400" size={36}/><h1 className="text-2xl font-black">Adventure complete!</h1>
        <div className="text-3xl tracking-widest text-amber-400">{mistakes===0&&!assisted?'★★★':mistakes<=2?'★★☆':'★☆☆'}</div>
        <p className="text-sm">{path.ending}</p><div className="rounded-xl border border-primary/30 bg-primary/5 p-3 flex items-center gap-3 text-left"><WorldSouvenir icon={path.icon}/><div><p className="text-xs text-primary font-bold uppercase tracking-wider">Souvenir collected</p><p className="font-bold">{path.souvenir}</p></div></div>
        <p className="text-xs text-muted-foreground">{turns.length} phrases practiced · {mistakes} retries{difficulty==='immersion'&&!assisted?' · Immersion stamp earned':''}.</p><p role="status" className={`text-xs ${saved?'text-muted-foreground':'text-amber-400'}`}>{saved?'Progress saved in your world passport.':'Progress is in this session, but could not be saved. Your device storage may be unavailable.'}</p>
        <div className="text-left space-y-2">{turns.map(t=><div key={t.answer} className="flex gap-2 items-center border-b border-border pb-2"><div className="flex-1"><p className="text-sm font-semibold">{t.answer}</p><p className="text-xs text-muted-foreground">{t.translation}</p></div><Button size="icon" variant="ghost" aria-label={`Hear ${t.answer}`} onClick={()=>void speakWord(t.answer,adventure.lang)}><Volume2 size={18}/></Button></div>)}</div>
        <Button className="w-full min-h-11" onClick={()=>{setPath(null);setFinished(false);setChoice(null);setPlayerX(80)}}><RotateCcw size={16}/> Choose another story</Button><Button variant="outline" className="w-full" onClick={()=>{leave();setView('passport')}}>Open passport</Button>
      </motion.section> : turn && <motion.section key={step} initial={reduce?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} className="space-y-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground"><span>{path.title}</span><span>{difficulty==='guided'?'Guided':'Immersion'} · {!choiceFallback&&responseStyle==='typed'?'Typing':!choiceFallback&&responseStyle==='voice'?'Speaking':'Choices'}</span></div>
        <div className="rounded-2xl border border-border bg-card p-4 space-y-2">
          <div className="flex items-center justify-between"><div className="flex gap-2 items-center"><LocalPortrait scene={adventure.scene} reaction={correct?'happy':choice?'retry':'idle'}/><span className="text-xs font-bold uppercase tracking-wider text-primary">{adventure.npc}</span></div><div className="flex gap-1"><Button variant="ghost" size="sm" disabled={speechActive} aria-label="Hear the character slowly" onClick={()=>void speakWord(turn.line,adventure.lang,{slow:true})}>Slow</Button><Button variant="ghost" size="icon" disabled={speechActive} aria-label="Hear the character" onClick={()=>void speakWord(turn.line,adventure.lang)}><Volume2 size={18}/></Button></div></div>
          <p className="text-xl font-bold" lang={adventure.lang}>{turn.line}</p>{(difficulty==='guided'||hint||correct)&&<p className="text-sm text-muted-foreground">{turn.meaning}</p>}
        </div>
        <div><p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Your turn</p><h2 className="text-base font-bold">{turn.goal}</h2></div>
        {responseStyle==='voice'&&!choiceFallback?<WorldVoiceAnswer lang={adventure.lang} target={turn.answer} alternates={turn.alternates} correct={correct} onActive={setSpeechActive} onAccept={()=>select(turn.answer)} onFallback={showChoices}/>:responseStyle==='typed'&&!choiceFallback?<form className="space-y-2" onKeyDown={e=>{if(e.key==='Enter'&&e.nativeEvent.isComposing)e.preventDefault()}} onSubmit={e=>{e.preventDefault();select(typed,true)}}>
          <label htmlFor="adventure-response" className="text-xs text-muted-foreground">Type the target phrase in {adventure.language}. Accents and written characters matter.</label>
          <Input id="adventure-response" lang={adventure.lang} className="min-h-12 text-base" value={typed} disabled={correct} onChange={e=>{setTyped(e.target.value);if(!correct)setChoice(null)}} autoComplete="off" autoCorrect="off" spellCheck={false} placeholder="Your response…"/>
          {!correct&&<><Button type="submit" className="w-full min-h-11" disabled={!normalize(typed)||attempted.current.has('typed:'+normalize(typed))}>Check response</Button><Button type="button" variant="outline" className="w-full min-h-11" onClick={showChoices}>Use phrase choices instead</Button></>}
        </form>:<div className="grid gap-2">{options.map(o=><motion.button key={o} disabled={correct||wrong.includes(o)} whileTap={reduce?undefined:{scale:.98}} onClick={()=>select(o)} className={`min-h-12 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors flex items-center justify-between gap-2 ${choice===o&&correct?'border-emerald-500 bg-emerald-500/15':wrong.includes(o)?'border-amber-500/40 bg-amber-500/5 text-muted-foreground':'border-border bg-card hover:border-primary/50'}`}><span lang={adventure.lang}>{o}</span>{choice===o&&correct&&<Check className="text-emerald-500 shrink-0" size={18}/>}</motion.button>)}</div>}
        <div aria-live="polite">{correct?<div className="rounded-xl bg-emerald-500/10 border border-emerald-500/40 p-3"><p className="flex items-center gap-2 text-sm font-bold text-emerald-500"><Sparkles size={16}/> <span lang={adventure.lang}>{turn.reply}</span></p><p className="text-xs text-muted-foreground mt-1">{turn.translation} · {turn.tip}</p><Button size="sm" variant="ghost" onClick={()=>void speakWord(turn.answer,adventure.lang)}><Volume2 size={14}/> Hear your answer</Button></div>:choice?<p className="text-amber-500 text-sm">{responseStyle==='typed'&&!choiceFallback?'Not the target phrase yet. Check the spelling or use phrase choices.':'That response doesn’t fit your goal. Try another — no progress is lost.'}</p>:null}</div>
        {correct&&step===0&&<div className="rounded-xl border border-border bg-card/80 p-3 space-y-2"><p className="text-xs uppercase tracking-wider font-bold text-muted-foreground">Choose where the story goes</p><div className="grid gap-2">{WORLD_PATHS[adventure.id].map(route=><Button key={route.id} variant={route.id===path.id?'default':'outline'} className="min-h-11 justify-start whitespace-normal text-left" aria-pressed={route.id===path.id} onClick={()=>setPath(route)}>{route.id===path.id?<Check size={14}/>:<ArrowRight size={14}/>} {route.title}</Button>)}</div><p className="text-[11px] text-muted-foreground">Your next exchanges and souvenir will follow this choice.</p></div>}
        {correct?<Button className="w-full min-h-12" onClick={next}>{step+1===turns.length?'Finish adventure':'Continue'} <ArrowRight size={16}/></Button>:<><Button variant="ghost" size="sm" onClick={revealHint} aria-expanded={hint}>{hint?'Hide help':difficulty==='immersion'?'Reveal translation & hint':'Need a hint?'}</Button>{hint&&<div className="rounded-xl border border-primary/25 bg-primary/5 p-3 space-y-1" role="status"><p className="text-xs font-bold text-primary">{coach.name} · Coaching</p><p className="text-xs text-muted-foreground">{coach.approach}</p><p className="text-sm">{turn.tip}</p></div>}</>}
      </motion.section>}
    </AnimatePresence>}
  </main>;
}
