import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/waitlist.ts';

async function call(method,body) {
 let status,payload;
 await handler({method,body},{status(code){status=code;return {json(value){payload=value;},end(){}};}});
 return {status,payload};
}
test('waitlist rejects invalid bodies without invoking providers',async()=>{
 const prior=globalThis.fetch;
 globalThis.fetch=()=>{throw Error('Provider must not be called');};
 try {
  for(const [method,body,status,error] of [
   ['GET',{},405,'method_not_allowed'],['POST','{',400,'invalid_body'],['POST','x'.repeat(4097),413,'body_too_large'],
   ['POST',null,400,'invalid_body'],['POST',[],400,'invalid_body'],['POST',{email:'bad'},400,'invalid_email'],
   ['POST',{email:'a'.repeat(255)+'@example.invalid'},400,'invalid_email'],
   ['POST',{email:'learner@example.invalid',phone:'123'},400,'invalid_phone'],
   ['POST',{email:'learner@example.invalid',phone:'1234567890123456'},400,'invalid_phone']
  ])assert.deepEqual(await call(method,body),{status,payload:{error}});
 }finally{globalThis.fetch=prior;}
});
test('unconfigured waitlist reports lack of delivery integration',async()=>{
 const keys=['RESEND_API_KEY','WAITLIST_NOTIFY_EMAIL','GOOGLE_SERVICE_ACCOUNT_EMAIL','GOOGLE_PRIVATE_KEY','GOOGLE_SHEET_ID'];
 const old=Object.fromEntries(keys.map(key=>[key,process.env[key]]));
 try{
  keys.forEach(key=>delete process.env[key]);
  assert.deepEqual(await call('POST',{email:'learner@example.invalid'}),{status:503,payload:{error:'not_configured'}});
 }finally{for(const key of keys){if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];}}
});

test('independent provider failures stay bounded, never require both, and do not leak details',async()=>{
 const keys=['RESEND_API_KEY','WAITLIST_NOTIFY_EMAIL','GOOGLE_SERVICE_ACCOUNT_EMAIL','GOOGLE_PRIVATE_KEY','GOOGLE_SHEET_ID'];
 const old=Object.fromEntries(keys.map(key=>[key,process.env[key]]));
 const prior=globalThis.fetch;
 try{
  Object.assign(process.env,{RESEND_API_KEY:'mock-key',WAITLIST_NOTIFY_EMAIL:'owner@example.invalid',GOOGLE_SERVICE_ACCOUNT_EMAIL:'mock@example.invalid',GOOGLE_PRIVATE_KEY:'invalid-test-key',GOOGLE_SHEET_ID:'mock-sheet'});
  let calls=0;
  globalThis.fetch=async(url,init)=>{calls++;assert.equal(url,'https://api.resend.com/emails');assert.ok(init.signal instanceof AbortSignal);return new Response(null,{status:200});};
  assert.deepEqual(await call('POST',{email:'learner@example.invalid',phone:'+1 (555) 123-4567'}),{status:200,payload:{ok:true,notified:true,recorded:false}});
  assert.equal(calls,1);
  globalThis.fetch=async()=>{throw Error('provider private failure');};
  assert.deepEqual(await call('POST',{email:'learner@example.invalid'}),{status:502,payload:{error:'delivery_failed'}});
  assert.deepEqual(await call('POST',{email:'learner@example.invalid',phone:'5551234567\nInjected'}),{status:400,payload:{error:'invalid_phone'}});
 }finally{globalThis.fetch=prior;for(const key of keys){if(old[key]===undefined)delete process.env[key];else process.env[key]=old[key];}}
});
