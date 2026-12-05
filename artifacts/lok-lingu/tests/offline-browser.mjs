/** Optional Chromium E2E: build first, then run with Playwright's Chromium
 * or CHROMIUM_PATH. No real microphone, external service writes or network. */
import {createRequire} from 'node:module';
import {existsSync} from 'node:fs';
import {preview} from 'vite';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const executablePath=process.env.CHROMIUM_PATH || (existsSync('/usr/lib/chromium/chromium')?'/usr/bin/chromium':undefined);
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});
const server=await preview({preview:{host:'127.0.0.1',port:4184,strictPort:true}});
const origin='http://127.0.0.1:4184';
try{
 const context=await browser.newContext({viewport:{width:402,height:874},reducedMotion:'reduce',serviceWorkers:'allow'});
 await context.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 const page=await context.newPage();
 await page.goto(origin+'/integrations');
 await page.getByText('Offline learning shell ready on this device.',{exact:true}).waitFor({timeout:60000});
 await page.evaluate(()=>localStorage.setItem('lok-lingu-lang','es'));
 await context.setOffline(true);
 await page.goto(origin+'/numbers');
 await page.getByRole('heading',{name:'Count beyond the word list.'}).waitFor();
 await page.goto(origin+'/study/workspaces');
 await page.getByRole('heading',{name:'Your practice spaces'}).waitFor();
 assert.equal(await page.evaluate(()=>localStorage.getItem('lok-lingu-lang')),'es');
 await page.goto(origin+'/integrations');
 await page.getByText('Offline learning shell ready on this device.',{exact:true}).waitFor();
 // Simulate OS/browser eviction of one file while the worker remains registered.
 await page.evaluate(async()=>{const names=(await caches.keys()).filter(n=>n.startsWith('loklingu-shell-'));for(const n of names){const cache=await caches.open(n);await cache.delete(new URL('index.html',location.origin).href);}});
 await page.getByText('Offline shell not verified.',{exact:false}).waitFor({timeout:20000});
 assert.equal(await page.evaluate(()=>localStorage.getItem('lok-lingu-lang')),'es');
 await context.close();
 console.log('PASS: cached direct navigation, offline progress, and eviction detection.');
}finally{await browser.close();await new Promise(resolve=>server.httpServer.close(resolve));}
