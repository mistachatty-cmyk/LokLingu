export type OfflineState='unsupported'|'preparing'|'ready'|'update-ready'|'unavailable';
export async function getOfflineRegistration(){
 if(typeof navigator==='undefined'||!('serviceWorker' in navigator))return undefined;
 return navigator.serviceWorker.getRegistration(import.meta.env.BASE_URL);
}
export function registerOfflineShell(){
 if(typeof navigator==='undefined'||!('serviceWorker' in navigator)||!import.meta.env.PROD)return;
 const register=()=>{void navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js',{scope:import.meta.env.BASE_URL,updateViaCache:'none'}).catch(()=>{});};
 if(document.readyState==='complete')register();else window.addEventListener('load',register,{once:true});
}
export async function offlineState():Promise<OfflineState>{
 if(typeof navigator==='undefined'||!('serviceWorker' in navigator))return 'unsupported';
 try{
   const reg=await getOfflineRegistration();
   if(!reg)return 'unavailable';
   if(reg.waiting)return 'update-ready';
   if(reg.active&&navigator.serviceWorker.controller)return 'ready';
   if(reg.installing||reg.active)return 'preparing';
   return 'unavailable';
 }catch{return 'unavailable';}
}
export async function applyOfflineUpdate():Promise<boolean>{
 try{
   const reg=await getOfflineRegistration();
   if(!reg?.waiting)return false;
   return await new Promise<boolean>(resolve=>{
     const timeout=window.setTimeout(()=>{navigator.serviceWorker.removeEventListener('controllerchange',changed);resolve(false);},10000);
     function changed(){window.clearTimeout(timeout);resolve(true);}
     navigator.serviceWorker.addEventListener('controllerchange',changed,{once:true});
     reg.waiting!.postMessage({type:'LOK_OFFLINE_ACTIVATE'});
   });
 }catch{return false;}
}
