/** Optional browser E2E. Requires Playwright + installed Chromium. Run after npm run build.
 * No network or real microphone needed: voice acceptance uses a deterministic test double.
 */
import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');
import { preview } from 'vite';
import assert from 'node:assert/strict';
import { ADVENTURES } from '../src/data/adventures.ts';
import { WORLD_PATHS, turnsForPath } from '../src/data/world-paths.ts';
const port=4177;
const browser=await chromium.launch({headless:true});
const server=await preview({preview:{host:'127.0.0.1',port,strictPort:true}});
try {
  for (const width of [320,402,430]) {
    const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce'});
    await page.goto(`http://127.0.0.1:${port}/adventures`);
    await page.getByRole('heading',{name:'Conversation Adventures'}).waitFor();
    await page.getByRole('button',{name:'Atlas',exact:true}).click();
    await page.getByRole('button',{name:/Sevilla · Café/}).click();
    await page.getByRole('button',{name:'Espresso machine',exact:true}).click();
    await page.getByRole('button',{name:'Try a quick recall'}).click();
    await page.getByRole('button',{name:'the coffee cup',exact:true}).click();
    await page.getByRole('button',{name:'the coffee machine',exact:true}).click();
    await page.getByText('Discovery learned!').waitFor();
    const a=ADVENTURES.find(a=>a.id==='cafe-es'), p=WORLD_PATHS[a.id][0];
    await page.getByRole('button',{name:new RegExp(p.title)}).click();
    for (const [i,t] of turnsForPath(a,p).entries()) {
      await page.getByRole('button',{name:t.answer,exact:true}).click();
      await page.getByRole('button',{name:i===4?'Finish adventure':'Continue',exact:true}).click();
    }
    await page.getByRole('heading',{name:'Adventure complete!'}).waitFor();
    await page.getByRole('button',{name:'Open passport'}).click();
    await page.getByText('Terrace postcard',{exact:true}).waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('lok-lingu-world-passport-v2'))['cafe-es'].paths.includes('terrace')),true);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('lok-lingu-world-discoveries-v1'))['cafe-es'].includes('machine')),true);
    await page.reload();
    await page.getByText('1/16 discoveries').waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),`Horizontal overflow at ${width}px`);
    await page.close();
  }
  const page=await browser.newPage({viewport:{width:402,height:844},reducedMotion:'reduce'});
  await page.addInitScript(()=>{
    window.SpeechRecognition=class {start(){queueMicrotask(()=>this.onresult?.({resultIndex:0,results:[Object.assign([{transcript:'Buenos días'}],{isFinal:true})]}));}abort(){}};
    window.webkitSpeechRecognition=window.SpeechRecognition;
  });
  await page.goto(`http://127.0.0.1:${port}/adventures`);
  await page.getByRole('button',{name:'Speak a phrase',exact:true}).click();
  await page.getByRole('button',{name:/A little espresso/}).click();
  await page.getByRole('button',{name:/Find a sunny seat/}).click();
  await page.getByRole('button',{name:'Speak response'}).click();
  await page.getByRole('button',{name:'Confirm response'}).click();
  await page.getByRole('button',{name:'Continue',exact:true}).waitFor();
  await page.getByRole('button',{name:'Continue',exact:true}).click();
  await page.getByRole('button',{name:'Use phrase choices instead'}).click();
  await page.getByRole('button',{name:'Un café, por favor',exact:true}).waitFor();
  await page.close();
  console.log('PASS: 3 mobile viewport adventure flows and simulated voice fallback.');
} finally { await browser.close();await new Promise(resolve=>server.httpServer.close(resolve)); }
