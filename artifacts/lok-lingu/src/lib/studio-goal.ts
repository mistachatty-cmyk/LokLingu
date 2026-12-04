export const STUDIO_GOALS=[5,10,20] as const;
export type StudioGoal=typeof STUDIO_GOALS[number];
export function readStudioGoal(mode:'voice'|'draw'):StudioGoal{
 try{const n=Number(localStorage.getItem('lok-lingu-'+mode+'-studio-goal'));return STUDIO_GOALS.includes(n as StudioGoal)?n as StudioGoal:10;}catch{return 10;}
}
export function writeStudioGoal(mode:'voice'|'draw',goal:StudioGoal):boolean {
 if(!STUDIO_GOALS.includes(goal))return false;
 try{localStorage.setItem('lok-lingu-'+mode+'-studio-goal',String(goal));return true;}catch{return false;}
}
export function studioProgress(correct:number,goal:StudioGoal){
 const count=Number.isFinite(correct)?Math.max(0,Math.floor(correct)):0;
 return {count,remaining:Math.max(0,goal-count),percentage:Math.min(100,Math.round(count/goal*100)),complete:count>=goal};
}
