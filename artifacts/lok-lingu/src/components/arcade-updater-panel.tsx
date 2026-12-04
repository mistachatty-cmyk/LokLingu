import { useState } from 'react';
import { UpdaterGlyph } from './updater-glyph';
import { collectArcadeUpdates, type ArcadeEntry, type ArcadeResult } from '@/lib/lok-updater-network';

/** Reusable in the hub: pass its live catalog, not a hard-coded second list. */
export function ArcadeUpdaterPanel({apps}: {apps: readonly ArcadeEntry[]}) {
  const [results,setResults] = useState<ArcadeResult[] | null>(null);
  const [busy,setBusy] = useState(false);
  const [query,setQuery] = useState('');
  async function check() {
    if (busy) return;
    setBusy(true);
    try { setResults(await collectArcadeUpdates(apps)); }
    finally { setBusy(false); }
  }
  const ready = results?.filter(r=>r.state==='ready').length ?? 0;
  const filtered = apps.filter(app=>app.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  return <section aria-label="GSix Arcade updates" className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-5">
    <div className="flex items-center gap-2 text-primary"><UpdaterGlyph kind="globe" size={20}/><h2 className="text-lg font-black">Across GSix Arcade</h2></div>
    <p className="text-sm text-muted-foreground">Check published updates from other arcade apps. Each app remains independent; an unavailable feed does not block the rest.</p>
    <button onClick={()=>void check()} disabled={busy} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 text-sm font-bold disabled:opacity-50"><UpdaterGlyph kind="refresh" size={16}/>{busy?'Checking arcade…':'Check arcade updates'}</button>
    <p role="status" className="text-xs text-muted-foreground">{busy?'Checking app feeds…':results?ready+' of '+apps.length+' feeds returned published notes.':'Not checked · '+apps.length+' catalog entries'}</p>
    <input type="search" aria-label="Find an arcade app" placeholder="Find an arcade app" value={query} onChange={e=>setQuery(e.target.value)} className="min-h-11 w-full rounded-lg border border-border bg-background px-3 text-base"/>
    <ul className="divide-y divide-border">
      {filtered.map(app=>{
        const result=results?.find(r=>r.app.appId===app.appId);
        return <li key={app.appId} className="py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <a href={app.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline">{app.name}<UpdaterGlyph kind="link" size={13}/></a>
            <span className="text-xs text-muted-foreground">{result?.state==='ready'?'Published notes':result?'Feed unavailable':'Not checked'}</span>
          </div>
          {result?.latest && <div className="space-y-1"><p className="text-sm font-medium">{result.latest.title} · {result.latest.date}</p><p className="text-xs text-muted-foreground">{result.latest.summary}</p><details className="text-xs"><summary className="min-h-11 flex items-center cursor-pointer font-semibold text-primary">Read release details</summary><ul className="space-y-1 pl-4 list-disc">{result.latest.items.map((item,i)=><li key={i}>{item.text}</li>)}</ul></details></div>}
        </li>;
      })}
    </ul>
    {!filtered.length && <p className="text-sm text-muted-foreground">No matching arcade apps.</p>}
  </section>;
}
