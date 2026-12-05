/** Portable Lok Updater v1 contract. No framework or application dependencies. */
export const UPDATE_KINDS = ['feature', 'content', 'fix', 'system', 'notice'] as const;
export type UpdateKind = typeof UPDATE_KINDS[number];
export type Release = {
  id: string; date: string; status: 'candidate' | 'published';
  title: string; summary: string; items: {kind: UpdateKind; text: string}[];
};
export type UpdateFeed = {
  schemaVersion: 1; appId: string; appName: string; revision: number;
  buildId: string; releases: Release[];
};
const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const id = (v: unknown): v is string => str(v, 100) && /^[a-z0-9][a-z0-9._-]*$/.test(v);
const date = (v: unknown): v is string => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const t = Date.parse(v);
  return Number.isFinite(t) && new Date(t).toISOString().slice(0, 10) === v;
};
export function parseUpdateFeed(value: unknown, expectedApp: string): UpdateFeed | null {
  if (!record(value) || value.schemaVersion !== 1 || value.appId !== expectedApp || !id(value.appId) ||
      !str(value.appName, 100) || !Number.isSafeInteger(value.revision) || Number(value.revision) < 1 ||
      !id(value.buildId) || !Array.isArray(value.releases) || value.releases.length < 1 || value.releases.length > 250) return null;
  const seen = new Set<string>();
  const releases: Release[] = [];
  for (const r of value.releases) {
    if (!record(r) || !id(r.id) || seen.has(r.id) || !date(r.date) ||
        (r.status !== 'candidate' && r.status !== 'published') || !str(r.title, 160) ||
        !str(r.summary, 800) || !Array.isArray(r.items) || !r.items.length || r.items.length > 50) return null;
    const items: Release['items'] = [];
    for (const item of r.items) {
      if (!record(item) || !UPDATE_KINDS.includes(item.kind as UpdateKind) || !str(item.text, 500)) return null;
      items.push({kind: item.kind as UpdateKind, text: item.text});
    }
    seen.add(r.id);
    releases.push({id:r.id,date:r.date,status:r.status,title:r.title,summary:r.summary,items});
  }
  if (!seen.has(value.buildId)) return null;
  return {schemaVersion:1,appId:value.appId,appName:value.appName,revision:Number(value.revision),buildId:value.buildId,releases};
}
export function orderedReleases(feed: UpdateFeed): Release[] {
  return [...feed.releases].sort((a,b) => b.date.localeCompare(a.date));
}
export function selectFeed(current: UpdateFeed, incoming: UpdateFeed): UpdateFeed {
  if(current.appId!==incoming.appId)return current;
  if(incoming.revision>current.revision)return incoming;
  // A confirmed publication of the exact same build may replace its candidate.
  if(incoming.revision===current.revision&&incoming.buildId===current.buildId&&current.releases.find(r=>r.id===current.buildId)?.status==='candidate'&&incoming.releases.find(r=>r.id===incoming.buildId)?.status==='published')return incoming;
  return current;
}
export function availableRelease(installed: UpdateFeed, remote: UpdateFeed): Release | undefined {
  if (installed.appId !== remote.appId || installed.buildId === remote.buildId || remote.revision <= installed.revision) return;
  return remote.releases.find(r => r.id === remote.buildId && r.status === 'published');
}
export function filterReleases(feed: UpdateFeed, query: string, kind: UpdateKind | 'all', unread?: ReadonlySet<string>): Release[] {
  const q = query.trim().toLocaleLowerCase();
  return orderedReleases(feed).filter(r => (!unread || unread.has(r.id)) &&
    (kind === 'all' || r.items.some(i => i.kind === kind)) &&
    (!q || [r.title,r.summary,r.date,...r.items.map(i => i.text)].join(' ').toLocaleLowerCase().includes(q)));
}
export function readIds(raw: string | null): string[] {
  try { const v: unknown = JSON.parse(raw ?? '[]'); return Array.isArray(v) ? [...new Set(v.filter(id))].slice(-250) : []; }
  catch { return []; }
}
export async function fetchUpdateFeed(url: string, appId: string, options: { timeoutMs?: number; fetcher?: typeof fetch } = {}): Promise<UpdateFeed> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? 5000);
  try {
    const response = await (options.fetcher ?? fetch)(url, {cache:'no-store', signal:controller.signal, credentials:'omit', redirect:'error'});
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Feed unavailable');
    const length = Number(response.headers.get('content-length') ?? 0);
    if (length > 1_000_000) throw new Error('Feed too large');
    const reader = response.body?.getReader();
    if (!reader) throw new Error('Empty feed');
    const decoder = new TextDecoder('utf-8', {fatal:true});
    let size = 0;
    let raw = '';
    try {
      while (true) {
        const {done,value} = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 1_000_000) { await reader.cancel(); throw new Error('Feed too large'); }
        raw += decoder.decode(value,{stream:true});
      }
      raw += decoder.decode();
    } finally { reader.releaseLock(); }
    const feed = parseUpdateFeed(JSON.parse(raw), appId);
    if (!feed) throw new Error('Invalid update feed');
    return feed;
  } finally { clearTimeout(timeout); }
}
