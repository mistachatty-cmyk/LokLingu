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
