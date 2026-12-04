import {catalogWordCount,FALLBACK_LANGUAGES} from './catalog-metadata.ts';
import type {Experience} from './experience.ts';
import {STUDIO_GOALS,type StudioGoal} from './studio-goal.ts';
export type Workspace={id:string;name:string;language:string;category:string;mode:'voice'|'draw';experience:Experience;goal:StudioGoal;translation:boolean};
export const WORKSPACE_KEY='lok-lingu-workspaces-v1';
const valid=(v:unknown):v is Workspace=>{
 if(!v||typeof v!=='object')return false;
 const w=v as Workspace;
 return typeof w.id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(w.id)&&typeof w.name==='string'&&w.name.trim().length>0&&w.name.length<=40&&typeof w.language==='string'&&FALLBACK_LANGUAGES.some(l=>l.code===w.language)&&typeof w.category==='string'&&catalogWordCount(w.language,w.category)>0&&['voice','draw'].includes(w.mode)&&['classic','enhanced'].includes(w.experience)&&STUDIO_GOALS.includes(w.goal)&&typeof w.translation==='boolean';
};
export function parseWorkspaces(raw:string|null):Workspace[]{
 try{const v=JSON.parse(raw??'[]');if(!Array.isArray(v))return [];const seen=new Set<string>();return v.filter(valid).filter(w=>{if(seen.has(w.id))return false;seen.add(w.id);return true;}).slice(0,8).map(({id,name,language,category,mode,experience,goal,translation})=>({id,name: name.trim(),language,category,mode,experience,goal,translation}));}catch{return [];}
}
export function readWorkspaces(){try{return parseWorkspaces(localStorage.getItem(WORKSPACE_KEY));}catch{return [];}}
export function saveWorkspaces(list:Workspace[]):boolean{
 try{localStorage.setItem(WORKSPACE_KEY,JSON.stringify(parseWorkspaces(JSON.stringify(list))));return true;}catch{return false;}
}
export function applyWorkspace(w:Workspace):boolean{
 if(!valid(w))return false;
 const values:Record<string,string|null>={
   'lok-lingu-lang':w.language,'lok-lingu-cat':w.category,'lok-lingu-mode':w.mode,
   ['lok-lingu-'+w.mode+'-experience']:w.experience,['lok-lingu-'+w.mode+'-studio-goal']:String(w.goal),
   'lok-lingu-show-translation':String(w.translation),'lok-lingu-custom-set-id':null,'lok-lingu-custom-order':null,'lok-lingu-count-start':null,
 };
 // Rules for normal topic practice: clear custom-set and count overrides.
 return applyValues(values);
}
function applyValues(values:Record<string,string|null>):boolean {
 const before=new Map<string,string|null>();
 try{
  for(const k of Object.keys(values))before.set(k,localStorage.getItem(k));
  for(const [k,v] of Object.entries(values)){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}
  return true;
 }catch{for(const [k,v] of before)try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch{}return false;}
}
