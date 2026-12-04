import {useState} from 'react';
import {Link,useLocation} from 'wouter';
import {ArrowLeft,Layers3,Plus,Play,Trash2} from 'lucide-react';
import {FALLBACK_LANGUAGES} from '@/lib/catalog-metadata';
import {getCategoryMeta} from '@/lib/categories';
import {readWorkspaces,saveWorkspaces,applyWorkspace,type Workspace} from '@/lib/workspaces';
import {STUDIO_GOALS,type StudioGoal} from '@/lib/studio-goal';
import type {Experience} from '@/lib/experience';
const base='min-h-12 rounded-xl border bg-background px-3 py-2 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-primary';
const categoryLabel=(id:string)=>getCategoryMeta(id)?.label??id.replaceAll('_',' ');
function initial():Omit<Workspace,'id'>{
 const read=(key:string,fallback:string)=>{try{return localStorage.getItem(key)??fallback;}catch{return fallback;}};
 const language=FALLBACK_LANGUAGES.find(l=>l.code===read('lok-lingu-lang','es'))??FALLBACK_LANGUAGES[0];
 const category=read('lok-lingu-cat','greetings');
 const mode=read('lok-lingu-mode','voice')==='draw'?'draw':'voice';
 const goal=Number(read('lok-lingu-'+mode+'-studio-goal','10'));
 return {name:'',language:language.code,category:language.categories.includes(category)?category:language.categories[0],mode,experience:read('lok-lingu-'+mode+'-experience','classic')==='enhanced'?'enhanced':'classic',goal:STUDIO_GOALS.includes(goal as StudioGoal)?goal as StudioGoal:10,translation:read('lok-lingu-show-translation','true')==='true'};
}
export default function Workspaces(){
 const [,navigate]=useLocation();
 const [items,setItems]=useState(readWorkspaces);
 const [draft,setDraft]=useState(initial);
 const [editing,setEditing]=useState<string|null>(null);
 const [notice,setNotice]=useState('');
 const language=FALLBACK_LANGUAGES.find(l=>l.code===draft.language)!;
 function save(){
  if(!draft.name.trim()){setNotice('Name your workspace first.');return;}
  if(!editing&&items.length>=8){setNotice('Remove a workspace before adding another (8 maximum).');return;}
  const id=editing??crypto.randomUUID();
  const row={...draft,id,name:draft.name.trim()};
  const next=editing?items.map(w=>w.id===editing?row:w):[...items,row];
  if(saveWorkspaces(next)){setItems(readWorkspaces());setDraft(initial());setEditing(null);setNotice('Workspace saved on this device.');}
  else setNotice('Storage unavailable. Your existing workspaces are unchanged.');
 }
 function remove(id:string){const next=items.filter(w=>w.id!==id);if(saveWorkspaces(next)){setItems(next);if(editing===id){setEditing(null);setDraft(initial());}setNotice('Workspace removed. Learning progress is unchanged.');}else setNotice('Could not remove workspace.');}
 function start(w:Workspace){if(applyWorkspace(w))navigate(w.mode==='voice'?'/game':'/draw');else setNotice('Could not apply workspace preferences. Practice remains available from Home.');}
 return <main className="max-w-2xl mx-auto p-4 pb-24 space-y-5">
 <Link href="/study" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground"><ArrowLeft size={16}/> Study Desk</Link>
 <header className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 to-card p-5 space-y-2"><div className="flex gap-2 items-center text-xs font-bold text-primary uppercase tracking-widest"><Layers3 size={18}/> Lok workspace collection</div><h1 className="text-3xl font-black">Your practice spaces</h1><p className="text-sm text-muted-foreground">Save a named setup for travel, handwriting, a daily warm-up or your favorite languages. Choose any setup and start instantly.</p><p className="text-xs text-muted-foreground">Free preview of personalization. No purchase required. All learning and progress remain shared.</p></header>
 <section aria-label="Saved workspaces" className="space-y-3"><h2 className="text-lg font-black">My workspaces · {items.length}/8</h2>{!items.length&&<p className="rounded-xl border p-4 text-sm text-muted-foreground">Create your first workspace below.</p>}{items.map(w=><article key={w.id} className="rounded-xl border bg-card p-4 space-y-3"><div className="flex justify-between gap-2"><div><h3 className="font-black break-words">{w.name}</h3><p className="text-xs text-muted-foreground">{FALLBACK_LANGUAGES.find(l=>l.code===w.language)?.name} · {categoryLabel(w.category)} · {w.mode} {w.experience==='classic'?'Classic':'Studio'} · {w.goal} target</p></div><Layers3 className="text-primary shrink-0" size={22}/></div><div className="flex flex-wrap gap-2"><button className={base+' bg-primary text-primary-foreground'} onClick={()=>start(w)}><Play size={16} className="inline mr-1"/> Start</button><button className={base} onClick={()=>{setEditing(w.id);setDraft(w);setNotice('Editing '+w.name);}}>Edit</button><button className={base} aria-label={'Remove '+w.name} onClick={()=>remove(w.id)}><Trash2 size={16} className="inline mr-1"/> Remove</button></div></article>)}</section>
 <section className="rounded-2xl border bg-card p-4 space-y-3"><h2 className="flex gap-2 items-center font-black"><Plus size={18}/>{editing?'Edit workspace':'New workspace'}</h2>
 <label className="block text-xs font-bold">Workspace name<input value={draft.name} maxLength={40} placeholder="Morning Spanish" onChange={e=>setDraft({...draft,name:e.target.value})} className={base+' mt-1 w-full text-base'}/></label>
 <div className="grid gap-3 sm:grid-cols-2"><label className="block text-xs font-bold">Language<select className={base+' mt-1 w-full'} value={draft.language} onChange={e=>{const l=FALLBACK_LANGUAGES.find(l=>l.code===e.target.value)!;setDraft({...draft,language:l.code,category:l.categories.includes(draft.category)?draft.category:l.categories[0]});}}>{FALLBACK_LANGUAGES.map(l=><option key={l.code} value={l.code}>{l.name}</option>)}</select></label><label className="block text-xs font-bold">Topic<select className={base+' mt-1 w-full'} value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}>{language.categories.map(c=><option key={c} value={c}>{categoryLabel(c)}</option>)}</select></label>
 <label className="block text-xs font-bold">Mode<select className={base+' mt-1 w-full'} value={draft.mode} onChange={e=>setDraft({...draft,mode:e.target.value as Workspace['mode']})}><option value="voice">Voice</option><option value="draw">Draw</option></select></label>
 <label className="block text-xs font-bold">Experience<select className={base+' mt-1 w-full'} value={draft.experience} onChange={e=>setDraft({...draft,experience:e.target.value as Experience})}><option value="classic">Classic</option><option value="enhanced">Studio</option></select></label>
 <label className="block text-xs font-bold">Studio target<select className={base+' mt-1 w-full'} value={draft.goal} onChange={e=>setDraft({...draft,goal:Number(e.target.value) as StudioGoal})}>{STUDIO_GOALS.map(n=><option key={n} value={n}>{n} correct</option>)}</select></label>
 <label className="flex items-center gap-2 min-h-12 text-sm font-bold"><input type="checkbox" checked={draft.translation} onChange={e=>setDraft({...draft,translation:e.target.checked})} className="accent-primary h-5 w-5"/> Show translation</label></div>
 <button onClick={save} disabled={!draft.name.trim()} className={base+' w-full bg-primary text-primary-foreground disabled:opacity-50'}>Save workspace</button>{editing&&<button className={base+' w-full'} onClick={()=>{setEditing(null);setDraft(initial());}}>Cancel edit</button>}
 <p role="status" className="text-xs text-muted-foreground">{notice}</p></section>
 </main>;
}
