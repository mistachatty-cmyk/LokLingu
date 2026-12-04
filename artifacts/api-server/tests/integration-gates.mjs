// Run after node build.mjs. No database/API keys and no remote requests.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { once } from 'node:events';
const probe=createServer();
probe.listen(0,'127.0.0.1');await once(probe,'listening');
const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
const env={PATH:process.env.PATH,HOME:process.env.HOME,NODE_ENV:'production',PORT:String(port)};
const child=spawn(process.execPath,['dist/index.mjs'],{env,stdio:['ignore','pipe','pipe']});
let output='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>output+=d);
const base='http://127.0.0.1:'+port+'/api';
try{
 let ready=false;
 for(let i=0;i<40;i++){
  try{if((await fetch(base+'/healthz')).ok){ready=true;break;}}catch{}
  if(child.exitCode!==null)break;
  await new Promise(r=>setTimeout(r,100));
 }
 assert.ok(ready,'Server did not start without credentials: '+output);
 assert.equal((await fetch(base+'/words/languages')).status,200);
 assert.equal((await fetch(base+'/words/es/numbers')).status,200);
 const checks=[['POST','/users'],['GET','/users/123'],['PUT','/users/123/state'],['GET','/users/123/state'],['POST','/scores'],['GET','/scores/user/123'],['GET','/stats/user/123'],['GET','/stats/global'],['GET','/leaderboard'],['GET','/leaderboard/summary'],['POST','/draw/recognize']];
 for(const [method,path] of checks){
  const response=await fetch(base+path,{method,...(method==='GET'?{}:{headers:{'Content-Type':'application/json'},body:'{}'})});
  assert.equal(response.status,503,method+' '+path);
  assert.equal(response.headers.get('cache-control'),'no-store');
  assert.equal((await response.json()).code,'INTEGRATION_DISABLED');
 }
 console.log('PASS: health and content work without credentials; all '+checks.length+' legacy integration routes fail closed.');
}finally{if(child.exitCode===null){child.kill();await once(child,'exit');}}
