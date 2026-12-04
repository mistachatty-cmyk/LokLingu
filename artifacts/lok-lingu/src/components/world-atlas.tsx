import { MapPin, ArrowRight, Check } from 'lucide-react';
import { ADVENTURES, type Adventure } from '@/data/adventures';
import type { WorldPassport } from '@/lib/world-progress';
const REGIONS = [
  {name:'Spain',language:'Spanish',ids:['cafe-es','station-es','market-es','tram-es'],color:'border-amber-500/40 bg-amber-500/5'},
  {name:'France',language:'French',ids:['bakery-fr','gallery-fr'],color:'border-sky-500/40 bg-sky-500/5'},
  {name:'Japan',language:'Japanese',ids:['ramen-ja','bookshop-ja'],color:'border-rose-500/40 bg-rose-500/5'},
];
export function WorldAtlas({passport,onArrive}:{passport:WorldPassport;onArrive:(a:Adventure)=>void}) {
 return <section className="space-y-3" aria-label="Travel atlas">
   <div><h2 className="font-black text-xl">Traveler's atlas</h2><p className="text-xs text-muted-foreground">Choose a region to explore. All routes are available from your first visit. This is a destination directory, not a geographic map.</p></div>
   {REGIONS.map(r=><div key={r.name} className={`rounded-2xl border p-3 space-y-2 ${r.color}`}>
     <div className="flex justify-between items-center"><h3 className="font-bold flex gap-2 items-center"><MapPin size={16}/>{r.name}</h3><span className="text-xs text-muted-foreground">{r.language}</span></div>
     {r.ids.map(id=>{const a=ADVENTURES.find(a=>a.id===id);return a&&<button key={id} onClick={()=>onArrive(a)} className="w-full flex items-center gap-2 rounded-xl border border-border bg-card p-3 text-left min-h-12 hover:border-primary/50"><div className="flex-1"><p className="font-bold text-sm">{a.place}</p><p className="text-xs text-muted-foreground">{a.title}</p></div>{passport[id]?.visits?<Check size={16} className="text-emerald-500"/>:<ArrowRight size={16}/>}</button>})}
   </div>)}
 </section>
}
