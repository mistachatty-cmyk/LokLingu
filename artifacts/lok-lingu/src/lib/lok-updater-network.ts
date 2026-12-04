/** For the GSix Arcade hub: one failure never blocks another app. */
import { fetchUpdateFeed, orderedReleases, type Release } from './lok-updater.ts';
export type ArcadeEntry = {appId:string;name:string;url:string;feedUrl:string};
export type ArcadeResult = {app:ArcadeEntry;state:'ready'|'unavailable';releases?:Release[];latest?:Release};
export async function collectArcadeUpdates(apps: readonly ArcadeEntry[], options: {fetcher?:typeof fetch;timeoutMs?:number;concurrency?:number} = {}): Promise<ArcadeResult[]> {
  const results: ArcadeResult[] = new Array(apps.length);
  let next = 0;
  async function worker() {
    while (next < apps.length) {
      const index = next++;
      const app = apps[index]!;
      try {
        const url = new URL(app.feedUrl);
        const origin = new URL(app.url);
        if (url.protocol !== 'https:' || url.origin !== origin.origin || url.username || url.password || url.search || url.hash ||
            !url.pathname.endsWith('/lok-updater.json')) throw new Error('Invalid catalog origin');
        const feed = await fetchUpdateFeed(url.href,app.appId,options);
        const releases = orderedReleases(feed).filter(r => r.status === 'published');
        const latest = releases[0];
        results[index] = latest ? {app,state:'ready',latest,releases} : {app,state:'unavailable'};
      } catch { results[index] = {app,state:'unavailable'}; }
    }
  }
  const limit = Math.min(apps.length, Math.max(1,Math.min(8,Math.floor(options.concurrency ?? 4) || 4)));
  await Promise.all(Array.from({length:limit},worker));
  return results;
}
