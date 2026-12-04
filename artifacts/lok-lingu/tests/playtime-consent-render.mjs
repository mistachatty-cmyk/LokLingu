// Simulated browser timing and mocked transport; never sends a real report.
import {createServer} from 'vite';
import assert from 'node:assert/strict';
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
const saved=new Map();
const intervals=new Map();
const reports=[];
let nextId=0,clock=0;
const fakeWindow=new EventTarget();
fakeWindow.parent=fakeWindow;
fakeWindow.setInterval=(fn,ms)=>{const id=++nextId;intervals.set(id,{fn,ms});return id;};
fakeWindow.clearInterval=id=>intervals.delete(id);
const fakeDoc=new EventTarget();fakeDoc.visibilityState='visible';fakeDoc.hasFocus=()=>true;
const fakeNavigator={doNotTrack:'0',globalPrivacyControl:false};
const restore=[];
const define=(key,value)=>{const prior=Object.getOwnPropertyDescriptor(globalThis,key);restore.push(()=>prior?Object.defineProperty(globalThis,key,prior):delete globalThis[key]);Object.defineProperty(globalThis,key,{configurable:true,value});};
define('window',fakeWindow);define('document',fakeDoc);define('navigator',fakeNavigator);
define('localStorage',{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)});
define('fetch',async(url,init)=>{reports.push({url,body:JSON.parse(init.body)});return {ok:true};});
const originalNow=Date.now;Date.now=()=>clock;
const tick=()=>{clock+=1000;for(const timer of intervals.values())if(timer.ms===1000)timer.fn();};
const flush=async()=>{for(const timer of intervals.values())if(timer.ms===30000)timer.fn();for(let i=0;i<10;i++)await Promise.resolve();};
try{
 const {startLokPlaytime}=await server.ssrLoadModule('/src/lib/lok/lokPlaytime.ts');
 const {setGuestPlaytimeEnabled}=await server.ssrLoadModule('/src/lib/lok/playtime-preference.ts');
 startLokPlaytime();assert.equal(intervals.size,0,'default off');
 setGuestPlaytimeEnabled(true);assert.equal(intervals.size,2);
 tick();tick();tick();await flush();
 assert.equal(reports.length,1);assert.deepEqual(reports[0].body,{p_app_key:'loklingu',p_seconds:2});
 assert.ok(reports[0].url.endsWith('/rest/v1/rpc/gsix_playtime_add_guest'));
 tick();tick();setGuestPlaytimeEnabled(false);await flush();
 assert.equal(intervals.size,0);assert.equal(reports.length,1,'pending carry must not flush on opt-out');
 fakeNavigator.globalPrivacyControl=true;setGuestPlaytimeEnabled(true);assert.equal(intervals.size,0);
 fakeNavigator.globalPrivacyControl=false;fakeNavigator.doNotTrack='1';setGuestPlaytimeEnabled(true);assert.equal(intervals.size,0);
 fakeNavigator.doNotTrack='0';fakeWindow.parent={};setGuestPlaytimeEnabled(true);assert.equal(intervals.size,0);
 assert.equal(reports.length,1);
 console.log('PASS: mocked guest tracking starts only after opt-in, reports no ID, drops pending time on opt-out, and honors GPC, DNT and embedded views.');
}finally{Date.now=originalNow;for(const f of restore.reverse())f();await server.close();}
