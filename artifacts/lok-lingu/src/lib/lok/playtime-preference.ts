// Device-only choice: deliberately outside the portable save prefix.
export const PLAYTIME_PREF_KEY='gsix.loklingu.guest-playtime.v1';
export const PLAYTIME_PREF_EVENT='loklingu-playtime-preference';
export function guestPlaytimeEnabled():boolean {
  try{return localStorage.getItem(PLAYTIME_PREF_KEY)==='true';}catch{return false;}
}
export function setGuestPlaytimeEnabled(enabled:boolean):boolean {
  try {
    localStorage.setItem(PLAYTIME_PREF_KEY,String(enabled));
    if(typeof window!=='undefined')window.dispatchEvent(new Event(PLAYTIME_PREF_EVENT));
    return true;
  }catch{return false;}
}
export function browserPrivacyRequested():boolean {
  if(typeof navigator==='undefined')return false;
  const nav=navigator as Navigator & {globalPrivacyControl?:boolean;msDoNotTrack?:string};
  const dnt=nav.doNotTrack||(typeof window!=='undefined'?(window as Window & {doNotTrack?:string}).doNotTrack:undefined)||nav.msDoNotTrack;
  return nav.globalPrivacyControl===true||dnt==='1'||dnt==='yes';
}
export function isEmbedded():boolean {
  if(typeof window==='undefined')return false;
  try{return window.parent!==window;}catch{return true;}
}
