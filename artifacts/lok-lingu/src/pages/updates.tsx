import { useState, lazy, Suspense } from 'react';
import registry from '../../../../docs/lok-updater/arcade-registry.json';
const ArcadePanel = lazy(() => import('@/components/arcade-updater-panel').then(m => ({default:m.ArcadeUpdaterPanel})));
import { Link } from 'wouter';
import { OfflinePanel } from '@/components/offline-panel';
import { UpdaterGlyph } from '@/components/updater-glyph';
import { useLokUpdater } from '@/hooks/use-lok-updater';
import { filterReleases, UPDATE_KINDS, type UpdateKind } from '@/lib/lok-updater';

const labels: Record<UpdateKind, string> = {feature:'New feature',content:'New content',fix:'Fix',system:'Ecosystem',notice:'Notice'};
export default function Updates() {
  const {feed,installed,status,checked,refresh,markRead,unreadIds,available} = useLokUpdater();
  const [showArcade,setShowArcade] = useState(false);
  const [query,setQuery] = useState('');
  const [kind,setKind] = useState<UpdateKind | 'all'>('all');
  const [onlyUnread,setOnlyUnread] = useState(false);
  const releases = filterReleases(feed,query,kind,onlyUnread ? unreadIds : undefined);
  const installedRelease = installed.releases.find(r => r.id === installed.buildId);
  return <div className="mx-auto max-w-2xl space-y-5 px-4 py-6 pb-12">
    <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><UpdaterGlyph kind="back" size={16}/> Back to arcade</Link>
    <header className="rounded-2xl border border-primary/25 bg-primary/5 p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary"><UpdaterGlyph kind="package" size={16}/> GSix Arcade · Lok ecosystem</span>
        <span className="rounded-full border border-border px-2.5 py-1 text-xs">{unreadIds.size} unread</span>
      </div>
      <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Lok Updater</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Your release history, new learning capabilities and app updates. Check anytime without interrupting your practice.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-background/80 p-3">
          <p className="text-xs text-muted-foreground">Installed build</p>
          <p className="mt-1 break-words text-sm font-bold">{installedRelease?.title ?? installed.buildId}</p>
          <p className="mt-1 text-xs text-muted-foreground">{installedRelease?.status === 'candidate' ? 'Release candidate · not confirmed live' : installedRelease?.date}</p>
        </div>
        <div className="rounded-xl border border-border bg-background/80 p-3">
          <p className="text-xs text-muted-foreground">Update feed</p>
          <p role="status" className="mt-1 flex items-center gap-2 text-sm font-bold">{status === 'checking' ? <UpdaterGlyph kind="refresh" size={15}/> : status === 'offline' ? <UpdaterGlyph kind="offline" size={15}/> : <UpdaterGlyph kind="check" size={15}/>}
            {status === 'checking' ? 'Checking…' : status === 'offline' ? 'Saved history' : 'Feed checked'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{status === 'offline' ? 'Network unavailable or feed invalid' : checked ? new Date(checked).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}) : 'Using bundled release notes'}</p>
        </div>
      </div>
      {available && <div className="mt-4 rounded-xl border border-primary/40 p-3">
        <p className="font-bold text-sm">New published build available: {available.title}</p>
        <p className="mt-1 text-xs text-muted-foreground">Finish and save your current activity before reloading. Updates never reload the app automatically.</p>
        <button onClick={() => window.location.reload()} className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-3 text-sm font-bold text-primary-foreground">Reload when ready <UpdaterGlyph kind="link" size={15}/></button>
      </div>}
      <div className="mt-4 flex flex-wrap gap-2">
        <button onClick={() => void refresh()} disabled={status === 'checking'} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium disabled:opacity-50"><UpdaterGlyph kind="refresh" size={16}/> Check now</button>
        <button onClick={() => markRead([...unreadIds])} disabled={!unreadIds.size} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium disabled:opacity-50"><UpdaterGlyph kind="check" size={16}/> Mark all read</button>
      </div>
    </header>
    <OfflinePanel/>
    <section aria-label="Filter release history" className="space-y-3">
      <label className="flex items-center gap-2 rounded-xl border border-border bg-card px-3"><UpdaterGlyph kind="search" size={17} className="shrink-0 text-muted-foreground"/><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search release notes" aria-label="Search release notes" className="min-h-12 min-w-0 flex-1 bg-transparent text-base outline-none focus-visible:ring-2 focus-visible:ring-primary"/></label>
      <div className="flex flex-wrap gap-2">
        {(['all',...UPDATE_KINDS] as const).map(k => <button key={k} aria-pressed={kind===k} onClick={() => setKind(k)} className={'min-h-11 rounded-full border px-3 text-xs font-semibold '+(kind===k ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card')}>{k==='all'?'All updates':labels[k]}</button>)}
        <button aria-pressed={onlyUnread} onClick={() => setOnlyUnread(!onlyUnread)} className={'min-h-11 rounded-full border px-3 text-xs font-semibold '+(onlyUnread?'border-primary bg-primary text-primary-foreground':'border-border bg-card')}>Unread only</button>
      </div>
    </section>
    <section aria-label="Release history" className="space-y-3">
      <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Release history · {releases.length}</h2>
      {!releases.length && <p className="rounded-xl border border-border p-5 text-sm text-muted-foreground">No matching updates. Try another filter or search.</p>}
      {releases.map(r => <article key={r.id} className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><UpdaterGlyph kind="clock" size={14}/><time dateTime={r.date}>{r.date}</time><span className="rounded-full border border-border px-2 py-1">{r.status === 'candidate'?'Candidate':'Published'}</span>{unreadIds.has(r.id) && <span className="font-bold text-primary">Unread</span>}</div>
        <h3 className="mt-3 text-xl font-bold break-words">{r.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{r.summary}</p>
        <ul className="mt-4 space-y-3">{r.items.filter(i => kind === 'all' || i.kind === kind).map((i,n) => <li key={n} className="flex flex-col gap-1 sm:flex-row sm:items-start sm:gap-2"><span className="w-fit shrink-0 rounded-md bg-muted px-2 py-1 text-xs font-semibold">{labels[i.kind]}</span><span className="min-w-0 break-words text-sm leading-relaxed">{i.text}</span></li>)}</ul>
        {unreadIds.has(r.id) && <button onClick={() => markRead([r.id])} className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-primary"><UpdaterGlyph kind="check" size={16}/> Mark read</button>}
      </article>)}
    </section>
    <button aria-expanded={showArcade} onClick={()=>setShowArcade(v=>!v)} className="min-h-11 w-full rounded-xl border border-border bg-card px-3 text-sm font-bold text-primary">{showArcade?'Hide GSix Arcade updates':'Explore GSix Arcade updates'}</button>
    {showArcade && <Suspense fallback={<p role="status">Loading arcade catalog…</p>}><ArcadePanel apps={registry.apps}/></Suspense>}
    <footer className="text-center text-xs text-muted-foreground">Lok Updater v1 · GSix.online shared release standard</footer>
  </div>;
}
