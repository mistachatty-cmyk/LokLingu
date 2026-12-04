// Measure the real static JS dependency closure, excluding lazy routes.
// Fail if vocabulary content leaks back into startup or the Number Lab.
import {readFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const root=new URL('../dist/public/',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('.vite/manifest.json',root),'utf8'));
const entry=Object.keys(manifest).find(key=>manifest[key].isEntry);
if(!entry)throw Error('Missing application entry in build manifest');
function closure(key){
  const visited=new Set();
  function visit(id){
    if(visited.has(id))return;
    if(!manifest[id])throw Error('Missing manifest dependency: '+id);
    visited.add(id);
    for(const child of manifest[id].imports??[])visit(child);
  }
  visit(key);
  return visited;
}
function hasCatalog(ids){
  return [...ids].some(id=>/offline-data|vocabulary-pack|locale-vocabulary|vocabulary-readings/.test(id+' '+manifest[id].file));
}
const initial=closure(entry);
const bytes=[...initial].filter(id=>manifest[id].file.endsWith('.js')).reduce((sum,id)=>sum+gzipSync(readFileSync(new URL(manifest[id].file,root))).length,0);
console.log('Startup static JS: '+(bytes/1000).toFixed(2)+' kB gzip (250 kB budget)');
if(bytes>250000||hasCatalog(initial))throw Error('Startup budget exceeded or full catalog included');
for(const page of ['numbers','number-dictation','decimal-lab','everyday-numbers']){
  const key='src/pages/'+page+'.tsx';
  if(!manifest[key])throw Error('Missing lazy number route '+key);
  if(hasCatalog(closure(key)))throw Error('Full vocabulary catalog leaked into '+page);
}
console.log('PASS: all four Number Lab routes are independent of the full vocabulary catalog.');
