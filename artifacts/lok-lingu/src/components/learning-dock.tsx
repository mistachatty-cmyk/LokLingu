import { motion, useReducedMotion } from 'framer-motion';
import { Mic, Pencil, Brain, Map, Zap } from 'lucide-react';
import { ADVENTURES } from '@/data/adventures';
import { WORLD_PATHS } from '@/data/world-paths';
import { readPassport } from '@/lib/world-progress';
import { discoveryCount, readDiscoveries } from '@/data/world-discoveries';
import type { PlayMode } from '@/lib/experience';

const MODES = [
  {id:'voice',name:'Voice',hint:'Speak & shatter',icon:Mic},
  {id:'draw',name:'Draw',hint:'Trace & write',icon:Pencil},
  {id:'vault',name:'Memory Vault',hint:'Practice due words',icon:Brain},
  {id:'adventures',name:'Adventures',hint:'Explore pixel worlds',icon:Map},
  {id:'rush',name:'Lingu Rush',hint:'60-second recall',icon:Zap},
] as const;
export function LearningDock({ mode, onMode, navigate, unsupported }: { mode: PlayMode; onMode: (mode: PlayMode)=>void; navigate: (route:string)=>void; unsupported:boolean }) {
  const reduced = useReducedMotion();
  const passport = readPassport();
  const landmarks=discoveryCount(readDiscoveries());
  const total = ADVENTURES.reduce((n,a)=>n+WORLD_PATHS[a.id].length,0);
  const discovered = ADVENTURES.reduce((n,a)=>n+WORLD_PATHS[a.id].filter(p=>passport[a.id]?.paths.includes(p.id)).length,0);
  return <section className="rounded-2xl border border-border bg-card/80 p-2.5 space-y-2" aria-label="Learning modes">
    <div className="flex items-center justify-between px-1"><p className="text-[10px] font-black uppercase tracking-[.2em] text-muted-foreground">Learning modes</p><span className="text-[9px] text-primary font-bold uppercase">Choose your style</span></div>
    <div className="grid grid-cols-2 gap-1.5">
      {MODES.map(({id,name,hint,icon:Icon})=>{
        const active=id===mode;
        return <motion.button type="button" key={id} whileTap={reduced?undefined:{scale:.96}} whileHover={reduced?undefined:{y:-2}} aria-pressed={id==='voice'||id==='draw'?active:undefined} onClick={()=>id==='voice'||id==='draw'?onMode(id):navigate('/'+id)} className={`relative flex items-center gap-2 min-h-14 rounded-xl border text-left p-2 transition-colors focus-visible:ring-2 focus-visible:ring-primary ${active?'border-primary bg-primary/15 text-primary':'border-border text-foreground hover:border-primary/50 bg-background/40'} ${id==='adventures'?'col-span-2 bg-gradient-to-r from-primary/10 to-amber-500/10 border-primary/30':''}`}>
          <div className={`rounded-lg p-2 shrink-0 ${active?'bg-primary/20':id==='adventures'?'bg-primary/15 text-primary':'bg-muted text-muted-foreground'}`}><Icon size={17}/></div>
          <div className="min-w-0"><div className="text-xs font-black leading-tight">{name}</div><div className="text-[10px] text-muted-foreground leading-tight">{id==='voice'&&unsupported?'Type fallback ready':id==='adventures'&&landmarks?`${landmarks} landmark${landmarks===1?'':'s'} learned`:hint}</div></div>
          {id==='adventures'&&<span className="ml-auto text-[10px] font-black text-primary text-right">{discovered||landmarks?`${discovered}/${total} collected`:'NEW'}</span>}
        </motion.button>;
      })}
    </div>
  </section>;
}
