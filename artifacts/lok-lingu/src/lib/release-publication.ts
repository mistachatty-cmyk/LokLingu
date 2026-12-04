import type {UpdateFeed} from './lok-updater';
/** Only the intended production build gets publication wording. Source and
 * local/preview builds remain candidates; no user-facing success is claimed
 * unless the production deployment is confirmed by the release operator. */
export function publicationManifest(feed:UpdateFeed,production:boolean):UpdateFeed {
 if(!production)return feed;
 return {...feed,releases:feed.releases.map(r=>r.id===feed.buildId?{...r,status:'published',summary:'The consolidated learning arcade release. Core learning remains free; native-language and device coverage limits are documented in the app.'}:r)};
}
