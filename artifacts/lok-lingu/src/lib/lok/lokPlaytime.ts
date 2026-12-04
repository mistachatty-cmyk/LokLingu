// Shared SDK remains vendored unchanged. Guest playtime is opt-in on this
// device, has no account identifier, and is disabled in hub frames.
import { startPlaytimeTracker, type PlaytimeTracker, type PlaytimeTrackerOptions } from './playtime';
import { guestPlaytimeEnabled, browserPrivacyRequested, isEmbedded, PLAYTIME_PREF_KEY, PLAYTIME_PREF_EVENT } from './playtime-preference';
export const PLAYTIME_APP_KEY = 'loklingu';
const env = (import.meta as unknown as {env?:Record<string,string|undefined>}).env ?? {};
let started=false;
let tracker:PlaytimeTracker|undefined;
let options:PlaytimeTrackerOptions|undefined;
function reconcile(){
  const allowed=guestPlaytimeEnabled()&&!browserPrivacyRequested()&&!isEmbedded();
  if(!allowed){
    // stop() flushes pending time; disable guest mode first so the SDK drops it.
    if(options)options.countGuests=false;
    tracker?.stop();
    tracker=undefined;
    options=undefined;
    return;
  }
  if(tracker)return;
  const supabaseUrl=env.VITE_LOK_SUPABASE_URL||'https://jfavkudihasswkhkouxq.supabase.co';
  const publishableKey=env.VITE_LOK_SUPABASE_ANON_KEY||'sb_publishable_ipcGPahvt2-j2YwBFBbvUQ_EJo2WJID';
  options={appKey:PLAYTIME_APP_KEY,supabaseUrl,publishableKey,getAccessToken:()=>null,countGuests:true};
  tracker=startPlaytimeTracker(options);
}
export function startLokPlaytime():void {
  if(started||typeof window==='undefined')return;
  started=true;
  window.addEventListener(PLAYTIME_PREF_EVENT,reconcile);
  window.addEventListener('storage',(e)=>{if(e.key===null||e.key===PLAYTIME_PREF_KEY)reconcile();});
  reconcile();
}
