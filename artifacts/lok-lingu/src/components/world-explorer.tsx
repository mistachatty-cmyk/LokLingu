import { useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Compass, Search, Volume2, ArrowRight, BookOpen, Sparkles, MapPin } from 'lucide-react';
import { useReducedMotion, motion } from 'framer-motion';
import type { Adventure } from '@/data/adventures';
import { WORLD_DISCOVERIES, type WorldDiscovery } from '@/data/world-discoveries';
import { PixelScene } from '@/components/pixel-scene';
import { Button } from '@/components/ui/button';
import { recordAttempt } from '@/lib/review';
import { speakWord } from '@/lib/speech-utils';
import { getEquippedCompanion } from '@/hooks/use-celebration';
import { getCompanionKit } from '@/lib/companions';

function companionName(): string | null {
  try { const id = getEquippedCompanion(); return id ? getCompanionKit(id)?.name ?? null : null; } catch { return null; }
}
type Stage = 'study'|'quiz'|'done';
export function WorldExplorer({adventure, playerColor, playerX, onMove, collected, onDiscover}: {
  adventure: Adventure; playerColor: string; playerX: number; onMove: (x:number)=>void;
  collected: string[]; onDiscover: (id:string)=>boolean;
}) {
  const reduce = useReducedMotion();
  const [spot, setSpot] = useState<WorldDiscovery|null>(null);
  const [stage, setStage] = useState<Stage>('study');
  const [misses, setMisses] = useState<string[]>([]);
  const [saved, setSaved] = useState(true);
  const [coach] = useState(companionName);
  const [offset, setOffset] = useState(0);
  const lock = useRef(false);
  const attempts = useRef(new Set<string>());
  function open(s: WorldDiscovery) {
    onMove(s.stop); setSpot(s); setStage('study'); setMisses([]); setSaved(true);
    lock.current=false;attempts.current.clear();setOffset(Math.floor(Math.random()*3));
  }
  function walk(delta:number) {setSpot(null);onMove(Math.max(12,Math.min(148,playerX+delta)));}
  function local() { onMove(80);setSpot(null); }
  function answer(value: string) {
    if (!spot || stage!=='quiz' || lock.current || attempts.current.has(value)) return;
    attempts.current.add(value);
    const correct=value===spot.translation;
    recordAttempt(adventure.lang,spot.word,correct);
    if (correct) {lock.current=true;setSaved(onDiscover(spot.id));setStage('done');}
    else setMisses(v=>[...v,value]);
  }
  const spots = WORLD_DISCOVERIES[adventure.id];
  const options=spot?[...spot.choices]:[];
  if (spot) options.splice(offset,0,spot.translation);
  return <section className="space-y-3" aria-label="Explore the location">
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative" style={{aspectRatio:'160 / 92'}}>
        <PixelScene scene={adventure.scene} label={adventure.place} playerX={playerX} playerColor={playerColor} animateTraveler={!reduce} active={playerX===80&&!spot}/>
        <div className="absolute top-2 left-2 rounded bg-black/75 px-2 py-1 text-[10px] font-semibold text-white">{adventure.place}</div>
        {spots.map(s=><button key={s.id} style={{left:`${s.x/160*100}%`,top:`${s.y/92*100}%`}} onClick={()=>open(s)} aria-label={`Explore ${s.object}${collected.includes(s.id)?', found':''}`} aria-pressed={spot?.id===s.id} className="absolute -translate-x-1/2 -translate-y-1/2 grid h-11 w-11 place-items-center rounded-full focus-visible:ring-2 focus-visible:ring-white">
          <span className={`grid place-items-center rounded-full w-8 h-8 border-2 border-white shadow-lg ${collected.includes(s.id)?'bg-emerald-700 text-white':spot?.id===s.id?'bg-amber-300 text-slate-950':'bg-slate-950/90 text-amber-200'}`}>{collected.includes(s.id)?<Check size={16}/>:<Search size={15}/>}</span>
        </button>)}
      </div>
      <div className="flex gap-1 p-2 border-t border-border items-center">
        <Button variant="outline" size="icon" className="h-11 w-11" aria-label="Walk left" disabled={playerX<=12} onClick={()=>walk(-12)}><ChevronLeft/></Button>
        <Button variant="outline" size="icon" className="h-11 w-11" aria-label="Walk right" disabled={playerX>=148} onClick={()=>walk(12)}><ChevronRight/></Button>
        <div className="flex-1 grid grid-cols-2 gap-1 min-w-0">
        <Button variant="outline" className="min-h-11 px-1 text-xs" onClick={()=>{setSpot(null);onMove(20)}}>Entrance</Button>
        <Button className="min-h-11 px-1 text-xs whitespace-normal" onClick={local}>Meet {adventure.npc}</Button></div>
      </div>
    </div>
    <div className="flex items-center justify-between gap-2"><h2 className="font-bold text-sm flex items-center gap-1.5"><Compass size={16} className="text-primary"/> Explore the scene</h2><span className="font-mono text-xs text-primary">{spots.filter(s=>collected.includes(s.id)).length}/{spots.length} found</span></div>
    <div className="grid grid-cols-2 gap-2">{spots.map(s=><Button key={s.id} variant={spot?.id===s.id?'default':'outline'} className="min-h-11 whitespace-normal text-xs" onClick={()=>open(s)} aria-pressed={spot?.id===s.id}>{collected.includes(s.id)?<Check size={15}/>:<Search size={15}/>} {s.object}</Button>)}</div>
    {spot?<motion.div key={spot.id} initial={reduce?false:{opacity:0,y:4}} animate={{opacity:1,y:0}} className="space-y-3 rounded-2xl border border-primary/30 bg-card p-4">
      <p className="text-[10px] uppercase tracking-[.18em] font-bold text-primary flex items-center gap-1"><BookOpen size={14}/> Field notebook · {spot.object}</p>
      <div className="flex items-center gap-2"><p className="text-xl font-black flex-1" lang={adventure.lang}>{spot.word}</p><Button variant="outline" size="icon" className="h-11 w-11" aria-label={`Hear ${spot.word}`} onClick={()=>void speakWord(spot.word,adventure.lang)}><Volume2/></Button></div>
      {stage==='study'?<><p className="text-sm font-semibold capitalize">{spot.translation}</p><p className="text-sm text-muted-foreground">{spot.detail}</p><Button className="w-full min-h-11" onClick={()=>setStage('quiz')}>Try a quick recall <ArrowRight size={15}/></Button></>:
       stage==='quiz'?<><p className="text-sm font-bold">What does this mean?</p><div className="grid gap-2">{options.map(value=><Button key={value} variant="outline" className="min-h-11 justify-start" disabled={misses.includes(value)} onClick={()=>answer(value)}>{value}</Button>)}</div><p role="status" className="text-xs text-muted-foreground">{misses.length?'Not quite — try another meaning.':'Take your time. There is no timer.'}</p><Button variant="ghost" onClick={()=>{setStage('study');setMisses([]);attempts.current.clear()}}>Review the word again</Button></>:
       <div role="status" className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3 space-y-1"><p className="font-bold flex gap-2 items-center text-emerald-500"><Sparkles size={17}/> Discovery learned!</p><p className="text-sm">{spot.word} · {spot.translation}</p><p className="text-xs text-muted-foreground">{saved?'Added to your field notebook and vocabulary review.':'Learned in this session, but the notebook could not be saved.'}</p></div>}
    </motion.div>:<div className="rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground">{coach?<><span className="font-bold text-foreground">{coach} · Travel companion </span>Try tapping a landmark to learn its name, then see if you can recall it.</>:playerX===80?`You're with ${adventure.npc}. Choose a story below or explore a landmark.`:'Tap a landmark to look closer, or go straight to a story below.'}</div>}
  </section>;
}
