/** Local aliases are display labels, never authenticated identities. */
export const PROFILE_EVENT='lok-lingu-local-profile';
export const PROFILE_ID_KEY='lok-lingu-userid';
export const PROFILE_NAME_KEY='lok-lingu-username';
export interface LocalProfile {userId:number|null;username:string}
export function readLocalProfile():LocalProfile {
  try {
    const id=localStorage.getItem(PROFILE_ID_KEY);
    const n=id!==null&&/^\d+$/.test(id)?Number(id):NaN;
    return {userId:Number.isSafeInteger(n)&&n>0?n:null,username:localStorage.getItem(PROFILE_NAME_KEY)??''};
  }catch{return {userId:null,username:''};}
}
export function localProfileId(existing:number|null):number {
  return existing&&Number.isSafeInteger(existing)&&existing>0?existing:Math.floor(Math.random()*899999)+100000;
}
export function writeLocalProfile(id:number,name:string):boolean{
  if (!Number.isSafeInteger(id)||id<=0||!name.trim()) return false;
  try{
    localStorage.setItem(PROFILE_ID_KEY,String(id));
    localStorage.setItem(PROFILE_NAME_KEY,name.trim());
    return true;
  }catch{return false;}
}
