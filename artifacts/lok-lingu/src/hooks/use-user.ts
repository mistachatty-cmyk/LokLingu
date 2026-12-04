import { useState, useEffect } from 'react';
import { PROFILE_EVENT, PROFILE_ID_KEY, PROFILE_NAME_KEY, readLocalProfile, writeLocalProfile } from '../lib/local-profile';

export function useUser() {
  const [profile,setProfile]=useState(readLocalProfile);
  const saveUser = (id: number, name: string):boolean => {
    const saved=writeLocalProfile(id,name);
    if(saved){
      setProfile(readLocalProfile());
      window.dispatchEvent(new Event(PROFILE_EVENT));
    }
    return saved;
  };
  useEffect(() => {
    const refresh=()=>setProfile(readLocalProfile());
    const handleStorageChange=(event:StorageEvent)=>{
      if(event.key===null||event.key===PROFILE_ID_KEY||event.key===PROFILE_NAME_KEY)refresh();
    };
    window.addEventListener('storage',handleStorageChange);
    window.addEventListener(PROFILE_EVENT,refresh);
    return ()=>{
      window.removeEventListener('storage',handleStorageChange);
      window.removeEventListener(PROFILE_EVENT,refresh);
    };
  }, []);
  return {...profile,saveUser};
}
