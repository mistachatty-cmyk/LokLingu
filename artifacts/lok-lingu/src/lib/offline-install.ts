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
/** Verify the actual cache, not merely worker registration (which can survive eviction). */
export function verifyOfflineWorker(worker:ServiceWorker, timeoutMs=1800):Promise<boolean>{
 return new Promise(resolve=>{
  const channel=new MessageChannel();
  const timeout=setTimeout(()=>finish(false),timeoutMs);
  function finish(ok:boolean){clearTimeout(timeout);channel.port1.close();resolve(ok);}
  channel.port1.onmessage=event=>{
   const d=event.data;
   finish(d?.ready===true&&Number.isSafeInteger(d.assets)&&d.assets>0&&d.present===d.assets);
  };
  try{worker.postMessage({type:'LOK_OFFLINE_STATUS'},[channel.port2]);}catch{finish(false);}
 });
}
export async function offlineState():Promise<OfflineState>{
 if(typeof navigator==='undefined'||!('serviceWorker' in navigator))return 'unsupported';
 try{
   const reg=await getOfflineRegistration();
   if(!reg)return 'unavailable';
   if(reg.waiting&&await verifyOfflineWorker(reg.waiting))return 'update-ready';
   if(reg.active&&navigator.serviceWorker.controller)return await verifyOfflineWorker(navigator.serviceWorker.controller)?'ready':'unavailable';
   if(reg.installing||reg.active)return 'preparing';
   return 'unavailable';
 }catch{return 'unavailable';}
}
export async function applyOfflineUpdate():Promise<boolean>{
 try{
   const reg=await getOfflineRegistration();
   if(!reg?.waiting||!await verifyOfflineWorker(reg.waiting))return false;
   return await new Promise<boolean>(resolve=>{
     const waiting=reg.waiting!;
     const timeout=window.setTimeout(()=>{navigator.serviceWorker.removeEventListener('controllerchange',changed);resolve(false);},10000);
     function changed(){if(navigator.serviceWorker.controller!==waiting)return;window.clearTimeout(timeout);navigator.serviceWorker.removeEventListener('controllerchange',changed);resolve(true);}
     navigator.serviceWorker.addEventListener('controllerchange',changed);
     try{waiting.postMessage({type:'LOK_OFFLINE_ACTIVATE'});}catch{window.clearTimeout(timeout);navigator.serviceWorker.removeEventListener('controllerchange',changed);resolve(false);}
   });
 }catch{return false;}
}
