import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import manifest from '../../public/lok-updater.json';
import {publicationManifest} from '@/lib/release-publication';
declare const __LOK_PRODUCTION_RELEASE__: boolean;
import { availableRelease, fetchUpdateFeed, parseUpdateFeed, readIds, selectFeed, type UpdateFeed } from '@/lib/lok-updater';

const APP = 'loklingu';
const bundled = parseUpdateFeed(manifest, APP);
if (!bundled) throw new Error('Invalid bundled Lok Updater manifest');
const installed: UpdateFeed = publicationManifest(bundled,typeof __LOK_PRODUCTION_RELEASE__!=='undefined'&&__LOK_PRODUCTION_RELEASE__);
const READ = 'lok-updater:' + APP + ':read:v1';
const CACHE = 'lok-updater:' + APP + ':feed:v1';
function read(key: string) { try { return localStorage.getItem(key); } catch { return null; } }
function write(key: string, value: string) { try { localStorage.setItem(key,value); } catch { /* Private mode: in-memory state stays usable. */ } }
function initialFeed() {
  try { const feed = parseUpdateFeed(JSON.parse(read(CACHE) ?? 'null'), APP); return feed ? selectFeed(installed,feed) : installed; }
  catch { return installed; }
}
function useUpdaterState() {
  const [feed,setFeed] = useState(initialFeed);
  const [seen,setSeen] = useState(() => readIds(read(READ)));
  const [status,setStatus] = useState<'checking'|'online'|'offline'>('checking');
  const [checked,setChecked] = useState<number | null>(null);
  const pending = useRef(false);
  const active = useRef(true);
  const refresh = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setStatus('checking');
    try {
      const latest = await fetchUpdateFeed(import.meta.env.BASE_URL + 'lok-updater.json',APP);
      if (!active.current) return;
      setFeed(current => {
        const next = selectFeed(current, latest);
        write(CACHE,JSON.stringify(next));
        return next;
      });
      setStatus('online');
      setChecked(Date.now());
    } catch { if (active.current) setStatus('offline'); }
    finally { pending.current = false; }
  },[]);
  useEffect(() => {
    active.current = true;
    void refresh();
    const storage = (event: StorageEvent) => { if (event.key === READ) setSeen(readIds(event.newValue)); };
    window.addEventListener('storage',storage);
    window.addEventListener('online',refresh);
    return () => { active.current = false; window.removeEventListener('storage',storage); window.removeEventListener('online',refresh); };
  },[refresh]);
  const markRead = useCallback((ids: string[]) => {
    setSeen(previous => {
      const next = [...new Set([...previous,...readIds(read(READ)),...ids])].slice(-250);
      write(READ,JSON.stringify(next));
      return next;
    });
  },[]);
  const unreadIds = new Set(feed.releases.filter(r => !seen.includes(r.id)).map(r => r.id));
  return {feed,installed,status,checked,refresh,markRead,unreadIds,available:availableRelease(installed,feed)};
}
const Context = createContext<ReturnType<typeof useUpdaterState> | null>(null);
export function LokUpdaterProvider({children}: {children: ReactNode}) {
  const value = useUpdaterState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useLokUpdater() {
  const value = useContext(Context);
  if (!value) throw new Error('LokUpdaterProvider is missing');
  return value;
}
