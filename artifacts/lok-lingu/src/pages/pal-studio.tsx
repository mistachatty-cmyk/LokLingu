import {useState,useEffect,type CSSProperties} from 'react';
import {Link} from 'wouter';
import {ArrowLeft,Check,Lock,Palette,Sparkles} from 'lucide-react';
import {STUDIO_PALS,STUDIO_PALETTES,studioTotalWords,studioUnlockProgress} from '@/lib/pal-studio';
import {PalArt} from '@/components/pal-art';
import {useTheme} from '@/hooks/use-theme';
import {getEquippedCompanion,setEquippedCompanion,setCompanionUnlocked} from '@/hooks/use-celebration';
const moods=['Hello!','Happy dance!','High five!','Ready to learn!'];
export default function PalStudio(){
 const [total,setTotal]=useState(()=>studioTotalWords());
 const [selected,setSelected]=useState<string>(STUDIO_PALS[0].id);
 const [palette,setPalette]=useState<string>(STUDIO_PALETTES[0].id);
 const [equipped,setEquipped]=useState(()=>{try{return getEquippedCompanion()}catch{return null}});
 const [reaction,setReaction]=useState(0);
 const [status,setStatus]=useState('');
 const {theme,setTheme}=useTheme();
 useEffect(()=>{const refresh=()=>setTotal(studioTotalWords());window.addEventListener('storage',refresh);window.addEventListener('focus',refresh);return()=>{window.removeEventListener('storage',refresh);window.removeEventListener('focus',refresh)}},[]);
 const pal=STUDIO_PALS.find(p=>p.id===selected)??STUDIO_PALS[0];
 const colors=STUDIO_PALETTES.find(p=>p.id===palette)??STUDIO_PALETTES[0];
 function equipPal(){if(studioTotalWords()<pal.at){setStatus('Keep practicing to unlock '+pal.name+'.');return;}try{if(equipped===pal.id){setEquippedCompanion(null);setEquipped(null);setStatus(pal.name+' is resting.');}else{setCompanionUnlocked(pal.id);setEquippedCompanion(pal.id);setEquipped(pal.id);setStatus(pal.name+' will join your next game.');}}catch{setStatus('Could not update your companion.');}}
 return <main className="max-w-2xl mx-auto px-4 pt-5 pb-28 space-y-5">
  <Link href="/" className="inline-flex items-center gap-2 min-h-11 text-sm font-bold"><ArrowLeft size={17}/> Arcade home</Link>
  <header className="space-y-2"><p className="text-xs font-bold tracking-[.22em] uppercase text-primary">Lok Collection · Vol. 01</p><h1 className="text-4xl font-black tracking-tight">Pal Studio</h1><p className="text-sm text-muted-foreground">Little friends. Big personality. Make the arcade feel like yours.</p></header>
  <section className="relative isolate overflow-hidden rounded-3xl border p-5 text-left" style={{background:`radial-gradient(ellipse at 75% 0%, ${colors.surface}, ${colors.bg} 70%)`,color:colors.foreground,borderColor:colors.primary+'55'}}>
   <div className="flex justify-between items-start gap-3"><div><p className="text-[10px] uppercase font-black tracking-widest" style={{color:colors.primary}}>Interactive preview</p><h2 className="text-2xl font-black">{pal.name}</h2><p className="text-sm opacity-90 max-w-[25ch]">{pal.detail}</p></div><span className="text-xs font-bold rounded-full border px-3 py-1 whitespace-nowrap" style={{borderColor:colors.primary+'88'}}>{total.toLocaleString()} words</span></div>
   <button type="button" aria-label={'Play with '+pal.name} onClick={()=>setReaction(n=>n+1)} className="relative mx-auto block w-52 max-w-full rounded-full focus-visible:ring-2 focus-visible:outline-none" style={{color:colors.primary}}>
     <span className="absolute inset-3 rounded-full border border-current opacity-20" aria-hidden="true"/>
     <span className="absolute inset-10 rounded-full border border-dashed border-current opacity-30" aria-hidden="true"/>
     <PalArt key={selected+'-'+reaction} pal={pal} className="relative w-full pal-bounce"/>
     {reaction>0&&<span key={'burst'+reaction} aria-hidden="true" className="pal-spark-burst">{Array.from({length:6},(_,i)=><i key={i} style={{'--angle':i*60+'deg',background:colors.secondary} as CSSProperties}/>)}</span>}
   </button>
   <p aria-live="polite" className="text-center text-sm font-bold min-h-6" style={{color:colors.primary}}>{reaction?moods[(reaction-1)%moods.length]:pal.quip}</p>
   <p className="text-center text-[11px] opacity-80">Tap your pal to play · no score or token changes</p>
   <div className="mt-4 flex flex-wrap gap-2">
    <button onClick={equipPal} disabled={total<pal.at} className="min-h-11 flex-1 rounded-xl font-black px-3 disabled:opacity-60" style={{background:colors.primary,color:colors.bg}}>{total<pal.at?`${pal.at-total} words until unlock`:equipped===pal.id?'Let pal rest':'Equip '+pal.name}</button>
    <button onClick={()=>{setTheme(colors.id);setStatus(colors.name+' selected.')}} disabled={total<colors.at} className="min-h-11 flex-1 border rounded-xl font-bold px-3 disabled:opacity-60" style={{borderColor:colors.primary,color:colors.foreground}}>{total<colors.at?`${colors.at-total} words until palette`:theme===colors.id?'Palette equipped':'Apply palette'}</button>
   </div>
   <p role="status" className="mt-2 min-h-5 text-xs" style={{color:colors.foreground}}>{status}</p>
  </section>
  <section><div className="flex items-center justify-between mb-3"><h2 className="text-xl font-black">Meet the pals</h2><span className="text-xs text-muted-foreground">{STUDIO_PALS.filter(p=>total>=p.at).length}/4 earned</span></div>
   <div className="grid grid-cols-2 gap-3">{STUDIO_PALS.map(p=>{const progress=studioUnlockProgress(p.at,total);return <button key={p.id} aria-pressed={selected===p.id} onClick={()=>{setSelected(p.id);setReaction(0);setStatus('')}} className={'min-w-0 rounded-2xl border bg-card p-3 text-left transition-colors '+(selected===p.id?'border-primary ring-1 ring-primary':'border-border')}><div className="flex items-center justify-between"><span className="text-[10px] font-bold uppercase text-muted-foreground">{progress.unlocked?'Earned':'Locked'}</span>{progress.unlocked?<Check size={14} className="text-primary"/>:<Lock size={14}/>}</div><div className="rounded-xl mt-2" style={{background:`linear-gradient(145deg, ${p.color}22, transparent)`}}><PalArt pal={p} className="w-24 mx-auto"/></div><h3 className="font-black">{p.name}</h3><p className="text-xs text-muted-foreground">{p.at} correct words</p><div className="h-1.5 rounded mt-2 bg-muted overflow-hidden"><div className="h-full bg-primary rounded" style={{width:progress.percent+'%'}}/></div></button>})}</div>
  </section>
  <section><h2 className="text-xl font-black flex items-center gap-2 mb-3"><Palette size={20}/> Palette collection</h2>
   <div className="grid grid-cols-2 gap-3">{STUDIO_PALETTES.map(p=><button key={p.id} onClick={()=>{setPalette(p.id);setStatus('')}} aria-pressed={palette===p.id} className={'rounded-2xl border p-3 text-left min-w-0 '+(palette===p.id?'ring-1 ring-primary border-primary':'border-border')} style={{background:p.bg,color:p.foreground}}><div className="flex gap-1.5 mb-2">{[p.surface,p.primary,p.secondary].map(c=><span key={c} className="h-6 flex-1 rounded-md" style={{background:c}}/>)}</div><p className="font-black text-sm">{p.name}</p><p className="text-xs leading-snug opacity-85">{p.description}</p><p className="mt-2 text-[10px] font-bold" style={{color:p.primary}}>{theme===p.id?'Equipped':total>=p.at?'Ready to equip':p.at+' correct words'}</p></button>)}</div>
  </section>
  <p className="text-xs text-muted-foreground flex items-start gap-2"><Sparkles size={16} className="shrink-0"/> Cosmetics use your existing accepted-answer count. Preview everything for free; no random purchases, no learning advantage.</p>
 </main>
}
