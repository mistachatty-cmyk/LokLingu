import { OfflinePanel } from "@/components/offline-panel";
import { useEffect, useState } from 'react';
import { Link } from 'wouter';
import { ArrowLeft, ShieldCheck, Globe, Cloud, Mic, PenTool, Trophy, CreditCard, Download, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { browserPrivacyRequested, guestPlaytimeEnabled, isEmbedded, PLAYTIME_PREF_EVENT, setGuestPlaytimeEnabled } from '@/lib/lok/playtime-preference';

const cards=[
 {icon:ShieldCheck,title:'Local profile & learning',status:'Available here',description:'Alias, Voice, Draw, Number Lab, Study Desk, collections and progress work without a GSix account.',path:'/study',action:'Study Desk'},
 {icon:RefreshCw,title:'Lok Updater',status:'Available here',description:'Bundled release notes and remote feed checks. Candidate updates are not published releases.',path:'/updates',action:'Open Lok Updater'},
 {icon:Download,title:'Portable saves',status:'Available here',description:'Export a local progress file and restore with a last-good backup. A device reset can erase local progress.',path:'/',action:'Home / save panel'},
 {icon:Mic,title:'Voice & speech',status:'Device dependent',description:'Browser speech recognition and installed voices vary by device; browser recognition may use a network service. Typed practice remains available.',path:'/game',action:'Voice'},
 {icon:PenTool,title:'Drawing recognition',status:'Device dependent',description:'Local handwriting recognition uses browser OCR; some language models need an initial download. No paid cloud recognition is enabled.',path:'/draw',action:'Draw'},
 {icon:Cloud,title:'GSix identity & cloud sync',status:'Not connected',description:'The existing GSix account badge links to the hub; it is not verified local account ownership. Cloud sync needs revision checks and recovery. Numeric local IDs are not credentials.'},
 {icon:Trophy,title:'Global rankings',status:'Held for verification',description:'Personal device history remains available. Global rankings need authenticated, validated score events.',path:'/leaderboard',action:'Personal ranks'},
 {icon:CreditCard,title:'Lok Pass & Passport',status:'Checkout unavailable',description:'Prices and cosmetics are previews; no purchases or verified cross-app entitlements are active. Core learning remains free.',path:'/themes',action:'Explore cosmetics'},
] as const;

export default function Integrations(){
 const [enabled,setEnabled]=useState(guestPlaytimeEnabled);
 const [message,setMessage]=useState('');
 useEffect(()=>{
   const refresh=()=>setEnabled(guestPlaytimeEnabled());
   window.addEventListener('storage',refresh);
   window.addEventListener(PLAYTIME_PREF_EVENT,refresh);
   return ()=>{window.removeEventListener('storage',refresh);window.removeEventListener(PLAYTIME_PREF_EVENT,refresh);};
 },[]);
 const blocked=browserPrivacyRequested()||isEmbedded();
 return <main className="space-y-4 p-5 pt-10 pb-28">
   <Link href="/settings" className="inline-flex items-center gap-2 text-sm text-muted-foreground"><ArrowLeft className="h-4 w-4"/> Settings</Link>
   <header className="rounded-2xl border border-primary/30 bg-primary/5 p-5 space-y-2">
    <p className="text-xs uppercase tracking-widest font-bold text-primary">Lok ecosystem</p>
    <h1 className="text-3xl font-black tracking-tight">Connections & privacy</h1>
    <p className="text-sm text-muted-foreground">See what works on this device, what depends on browser capabilities, and what services still need secure integration. These are capability labels, not live service uptime checks.</p>
   </header>
   <section className="rounded-2xl border bg-card p-4 space-y-3">
    <div className="flex items-start justify-between gap-4">
     <div className="space-y-1"><Globe className="h-5 w-5 text-primary"/><h2 className="font-black text-lg">GSix guest playtime</h2>
      <p className="text-sm text-muted-foreground">Optional. Shares only app name and active seconds with the GSix tally; no account ID or client ID is included. The endpoint receives normal network connection metadata. Turning this off stops new reports.</p></div>
     <Switch aria-label="Share anonymous guest playtime" checked={enabled} onCheckedChange={next=>{
       if(setGuestPlaytimeEnabled(next)){setEnabled(next);setMessage(next?'Guest playtime preference enabled on this device.':'Guest playtime sharing is off.');}
       else setMessage('Could not save this preference. Sharing stays off when storage is unavailable.');
     }}/>
    </div>
    <p className="text-xs font-bold text-primary">{blocked?'Browser privacy preference or embedded view prevents reporting.':enabled?'Enabled by preference — server delivery not verified.':'Off by default.'}</p>
    <p className="text-xs text-muted-foreground">This setting controls LokLingu guest playtime only, not the central GSix account badge or browser speech services.</p>
    <p className="text-xs text-muted-foreground">Global Privacy Control and Do Not Track are respected. Embedded GSix views are excluded to avoid double counting. This preference is not copied in your save file.</p>
    <p role="status" className="text-xs text-muted-foreground">{message}</p>
   </section>
   <OfflinePanel/>
   <section className="grid gap-3 sm:grid-cols-2" aria-label="Integration capabilities">
   {cards.map(card=><article key={card.title} className="rounded-xl border bg-card p-4 space-y-2">
     <div className="flex flex-wrap items-center justify-between gap-1"><card.icon className="h-5 w-5 text-primary"/><span className="text-[11px] rounded-full border px-2 py-1 font-bold">{card.status}</span></div>
     <h2 className="font-bold">{card.title}</h2><p className="text-sm text-muted-foreground">{card.description}</p>
     {'path' in card&&<Button asChild size="sm" variant="outline"><Link href={card.path}>{card.action}</Link></Button>}
   </article>)}
   </section>
 </main>;
}
