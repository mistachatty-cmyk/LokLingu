import {useEffect,useState} from 'react';
import {WifiOff,RefreshCw} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {applyOfflineUpdate,getOfflineRegistration,offlineState,type OfflineState} from '@/lib/offline-install';
const messages:Record<OfflineState,string>={unsupported:'Offline installation is not supported by this browser.',preparing:'Preparing the local lesson shell…',ready:'Offline learning shell ready on this device.', 'update-ready':'New offline shell downloaded. Apply when you finish practicing.',unavailable:'Offline shell not verified. Keep a portable save and check again while connected.'};
export function OfflinePanel(){
 const [state,setState]=useState<OfflineState>('preparing');
 const [busy,setBusy]=useState(false);
 const [notice,setNotice]=useState('');
 async function refresh(){setState(await offlineState());}
 useEffect(()=>{void refresh();const id=window.setInterval(()=>void refresh(),10000);return()=>window.clearInterval(id);},[]);
 async function check(){setBusy(true);setNotice('');try{const reg=await getOfflineRegistration();await reg?.update();await refresh();}catch{setNotice('Update check unavailable. Your current learning shell is unchanged.');}finally{setBusy(false);}}
 async function activate(){setBusy(true);if(await applyOfflineUpdate())window.location.reload();else{setNotice('Could not switch builds. Try again after saving your practice.');setBusy(false);}}
 return <section className="rounded-2xl border bg-card p-4 space-y-3">
  <div className="flex gap-3 items-start"><WifiOff className="h-5 w-5 shrink-0 text-primary"/><div><h2 className="font-black">Offline learning</h2><p role="status" className="text-sm text-muted-foreground">{messages[state]}</p></div></div>
  <p className="text-xs text-muted-foreground">Downloaded app screens and vocabulary work without a connection. Speech recognition, voices, external account services and first-time OCR models may require internet. Cache storage can be cleared by the device; keep a portable save.</p>
  <div className="flex flex-wrap gap-2"><Button variant="outline" size="sm" disabled={busy||state==='unsupported'} onClick={()=>void check()}><RefreshCw className="mr-1 h-4 w-4"/> Check offline shell</Button>{state==='update-ready'&&<Button size="sm" disabled={busy} onClick={()=>void activate()}>Apply update & reload</Button>}</div>
  <p role="status" className="text-xs text-muted-foreground">{notice}</p>
 </section>;
}
