import {useState} from 'react';
import {STUDIO_GOALS,readStudioGoal,writeStudioGoal,studioProgress} from '@/lib/studio-goal';
export function StudioGoalMeter({mode,correct}:{mode:'voice'|'draw';correct:number}){
 const [goal,setGoal]=useState(()=>readStudioGoal(mode));
 const [notice,setNotice]=useState('');
 const progress=studioProgress(correct,goal);
 return <div className="space-y-2 border-t border-border pt-2">
  <div className="flex flex-wrap items-center justify-between gap-2">
   <span className="text-xs font-bold">Practice target</span>
   <div className="flex gap-1" role="group" aria-label={mode+' session target'}>
    {STUDIO_GOALS.map(n=><button key={n} type="button" aria-pressed={goal===n} onClick={()=>{setGoal(n);setNotice(writeStudioGoal(mode,n)?'':'Target applies to this session only.');}} className={'min-h-10 min-w-10 rounded-lg border px-2 text-xs font-bold focus-visible:ring-2 focus-visible:ring-primary '+(goal===n?'border-primary bg-primary/15 text-primary':'border-border')}>{n}</button>)}
   </div>
  </div>
  <div className="flex justify-between gap-2 text-xs"><span className="font-mono tabular-nums">{progress.count}/{goal} correct</span><span className="text-muted-foreground">{progress.complete?'Target reached!':progress.remaining+' to go'}</span></div>
  <div role="progressbar" aria-label="Correct answers toward target" aria-valuenow={Math.min(progress.count,goal)} aria-valuemin={0} aria-valuemax={goal} className="h-2 rounded-full overflow-hidden bg-muted"><div className="h-full bg-primary transition-[width] motion-reduce:transition-none" style={{width:progress.percentage+'%'}}/></div>
  <p className="text-[11px] text-muted-foreground" role="status">{notice||'Keep practicing after the target. No extra rewards or scoring changes.'}</p>
 </div>;
}
