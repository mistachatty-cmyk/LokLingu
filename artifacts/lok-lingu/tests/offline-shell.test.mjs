import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {runInNewContext} from 'node:vm';
import {generateOfflineWorker} from '../scripts/offline-build.mjs';
test('offline shell is deterministic and cache only handles public app routes and hashed assets',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'lok-shell-'));
 try{
  mkdirSync(join(dir,'assets'));mkdirSync(join(dir,'vendor'));
  for(const name of ['index.html','manifest.json','favicon.svg','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','audio-processor.js','assets/main-HASH.js','vendor/model.gz','lok-updater.json'])writeFileSync(join(dir,name),name);
  const {build,files}=generateOfflineWorker(dir);assert.equal(generateOfflineWorker(dir).build,build);
  assert.ok(files.includes('assets/main-HASH.js'));assert.ok(!files.includes('lok-updater.json'));assert.ok(!files.some(f=>f.startsWith('vendor')));
  const handlers=new Map(),entries=new Map(),deletions=[],stores=new Map();
  const cache={addAll:async requests=>{for(const r of requests)entries.set(r.url,'cached:'+r.url);},match:async r=>entries.get(typeof r==='string'?r:r.url)};
  let skip=0,claim=0;
  const scope='https://lingu.example/';
  runInNewContext(readFileSync(join(dir,'sw.js'),'utf8'),{URL,Request,fetch:async()=> 'network',self:{registration:{scope},addEventListener:(name,handler)=>handlers.set(name,handler),clients:{claim:async()=>claim++},skipWaiting:async()=>skip++},caches:{open:async name=>{stores.set(name,cache);return cache;},keys:async()=>['not-lok','loklingu-shell-older','loklingu-shell-old',...stores.keys()],delete:async name=>{deletions.push(name);return true;}}});
  let pending;handlers.get('install')({waitUntil:p=>pending=p});await pending;assert.equal(skip,0);
  handlers.get('activate')({waitUntil:p=>pending=p});await pending;assert.equal(claim,1);assert.deepEqual(deletions,['loklingu-shell-older']);
  function request(path,mode='navigate',method='GET'){let response;handlers.get('fetch')({request:{url:new URL(path,scope).href,mode,method},respondWith:r=>response=r});return response;}
  assert.equal(await request('study/workspaces'),'cached:'+scope+'index.html');
  assert.equal(await request('assets/main-HASH.js','cors'),'cached:'+scope+'assets/main-HASH.js');
  for(const path of ['api/waitlist','lok-updater.json','sw.js','vendor/model.gz','not-an-app-route','https://gsix.online/lok-account.js','study?private=1'])assert.equal(request(path),undefined,path);
  assert.equal(request('study','navigate','POST'),undefined);
  handlers.get('message')({data:{type:'LOK_OFFLINE_ACTIVATE'},waitUntil:p=>pending=p});await pending;assert.equal(skip,1);
 }finally{rmSync(dir,{recursive:true,force:true});}
});
