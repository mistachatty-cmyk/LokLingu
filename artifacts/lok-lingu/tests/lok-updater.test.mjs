import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseUpdateFeed,selectFeed,availableRelease,filterReleases,fetchUpdateFeed,readIds} from '../src/lib/lok-updater.ts';
import {collectArcadeUpdates} from '../src/lib/lok-updater-network.ts';
const raw=JSON.parse(readFileSync(new URL('../public/lok-updater.json',import.meta.url),'utf8'));
const feed=parseUpdateFeed(raw,'loklingu');
const newFeed=(status='published')=>({...feed,revision:feed.revision+1,buildId:'next',releases:[...feed.releases,{...feed.releases.find(r=>r.status==='published'),id:'next',status,date:'2026-12-04',title:'New release'}]});
const response=(data)=>new Response(JSON.stringify(data),{headers:{'content-type':'application/json'}});
test('bundled manifest is valid and candidate is not a published release',()=>{assert.ok(feed);assert.equal(feed.releases[0].status,'candidate');assert.equal(availableRelease(feed,feed),undefined);});
test('reject unsupported schema, app mismatch, missing build, duplicate release, invalid date and unknown kind',()=>{
  for(const invalid of [{...raw,schemaVersion:2},{...raw,appId:'other'},{...raw,buildId:'missing'},{...raw,releases:[raw.releases[0],raw.releases[0]]},{...raw,releases:[{...raw.releases[0],date:'2026-02-30'}]},{...raw,releases:[{...raw.releases[0],items:[{kind:'other',text:'bad'}]}]}]) assert.equal(parseUpdateFeed(invalid,'loklingu'),null);
});
test('reject malformed and oversized data',()=>{for(const v of [null,[],{}, {...raw,revision:-1},{...raw,appName:'x'.repeat(101)},{...raw,releases:[{...raw.releases[0],items:[]}]}])assert.equal(parseUpdateFeed(v,'loklingu'),null);});
test('stale feed cannot overwrite newer feed',()=>{const latest=newFeed();assert.equal(selectFeed(latest,feed),latest);assert.equal(selectFeed(latest,{...latest,buildId:'unexpected'}),latest);assert.equal(selectFeed(feed,latest),latest);assert.equal(selectFeed(feed,{...latest,appId:'other'}),feed);});
test('only a distinct published newer build offers reload',()=>{assert.equal(availableRelease(feed,newFeed())?.id,'next');assert.equal(availableRelease(feed,newFeed('candidate')),undefined);assert.equal(availableRelease(feed,{...newFeed(),buildId:feed.buildId}),undefined);});
test('search, category and unread work together',()=>{const latest=newFeed();assert.equal(filterReleases(latest,'number','feature',new Set(['next'])).length,1);assert.equal(filterReleases(latest,'nonsense','all').length,0);assert.equal(filterReleases(latest,'','fix').length,3);assert.equal(filterReleases(latest,'pagination','fix').length,2);assert.equal(filterReleases(latest,'nonsense','fix').length,0);});
test('read state sanitizes malformed and duplicate IDs',()=>{assert.deepEqual(readIds('not JSON'),[]);assert.deepEqual(readIds('["ok","ok",5,"<script>","next"]'),['ok','next']);});
test('fetch checks MIME, malformed JSON, size, app identity and HTTP error',async()=>{
  assert.deepEqual(await fetchUpdateFeed('/feed','loklingu',{fetcher:async()=>response(raw)}),feed);
  for(const r of [new Response('<html>'),new Response('{broken',{headers:{'content-type':'application/json'}}),new Response('',{status:404}),response({...raw,appId:'other'}),new Response('x'.repeat(1000001),{headers:{'content-type':'application/json'}})])await assert.rejects(fetchUpdateFeed('/feed','loklingu',{fetcher:async()=>r}));
});
test('fetch timeout aborts and rejects',async()=>{await assert.rejects(fetchUpdateFeed('/feed','loklingu',{timeoutMs:10,fetcher:async(_url,options)=>new Promise((_resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new Error('timeout')),{once:true}))}),/timeout/);});
test('arcade collects published notes, isolates errors, rejects unknown origin, hides candidates',async()=>{
  const apps=['loklingu','broken','candidate','mismatch'].map(appId=>({appId,name:appId,url:'https://'+appId+'.gsix.online',feedUrl:'https://'+appId+'.gsix.online/lok-updater.json'}));
  apps[3].feedUrl='https://other.example/lok-updater.json';
  const called=[];
  const result=await collectArcadeUpdates(apps,{concurrency:2,fetcher:async url=>{called.push(url);if(url.includes('broken'))throw new Error('offline');if(url.includes('candidate'))return response({...raw,appId:'candidate',releases:[raw.releases[0]]});return response(newFeed());}});
  assert.deepEqual(result.map(r=>r.state),['ready','unavailable','unavailable','unavailable']);assert.deepEqual(new Set(result[0].releases.map(r=>r.id)),new Set(['next','learning-expansion-2026-12-04']));assert.equal(called.length,3);
});
test('all catalog apps are tracked once',()=>{const registry=JSON.parse(readFileSync(new URL('../../../docs/lok-updater/arcade-registry.json',import.meta.url),'utf8'));assert.equal(registry.apps.length,19);assert.equal(new Set(registry.apps.map(a=>a.appId)).size,19);assert.equal(registry.apps.filter(a=>a.implementation==='deployed').length,1);});

test('same build may advance from candidate to published without a revision increase',()=>{const confirmed={...feed,releases:feed.releases.map(r=>r.id===feed.buildId?{...r,status:'published'}:r)};assert.equal(selectFeed(feed,confirmed),confirmed);assert.equal(selectFeed(confirmed,feed),confirmed);});
