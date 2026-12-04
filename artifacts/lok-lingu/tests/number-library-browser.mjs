/** Local browser smoke tests: no physical microphone or handwriting hardware.
 * Run after a production build. CHROMIUM_PATH optionally selects an executable. */
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { preview } from 'vite';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const executablePath=process.env.CHROMIUM_PATH || (existsSync('/usr/lib/chromium/chromium') ? '/usr/bin/chromium' : undefined);
const browser=await chromium.launch({headless:true,executablePath,args:['--no-sandbox']});
const port=4181;
const server=await preview({preview:{host:'127.0.0.1',port,strictPort:true}});
const origin='http://127.0.0.1:'+port;
try{
  for(const [width,height] of [[320,720],[402,874],[768,1024],[1440,900]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const pageErrors=[];
    page.on('pageerror',e=>pageErrors.push(e.message));
    await page.goto(origin+'/numbers');
    await page.getByRole('heading',{name:'Count beyond the word list.'}).waitFor();
    await page.getByLabel('Language',{exact:true}).selectOption('hi');
    await page.getByLabel('Starting number').fill('१०००००');
    await page.getByText('एक लाख',{exact:true}).waitFor();
    await page.getByLabel('Explore by place value').selectOption('1000');
    await page.getByRole('button',{name:'Next',exact:true}).click();
    assert.equal(await page.getByLabel('Starting number').inputValue(),'101000');
    await page.getByRole('button',{name:'Previous',exact:true}).click();
    assert.equal(await page.getByLabel('Starting number').inputValue(),'100000');
    await page.getByLabel('Starting number').fill('9'.repeat(100));
    await page.getByText('Digit-by-digit reading',{exact:true}).waitFor();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Number Lab overflow at '+width);
    await page.getByLabel('Starting number').fill('12.5');
    assert.ok(await page.getByRole('button',{name:'Count by voice'}).isDisabled());
    await page.getByLabel('Language',{exact:true}).selectOption('es');
    await page.getByLabel('Starting number').fill('1000000');
    await page.getByText('un millón',{exact:true}).waitFor();
    await page.getByRole('button',{name:'Count by voice'}).click();
    await page.waitForURL('**/game');
    assert.equal(await page.evaluate(()=>localStorage.getItem('lok-lingu-count-start')),'1000000');
    await page.getByText('un millón',{exact:true}).first().waitFor();
    await page.goto(origin+'/numbers');
    await page.getByLabel('Starting number').fill('1000001');
    await page.getByRole('button',{name:'Count by drawing'}).click();
    await page.waitForURL('**/draw');
    assert.equal(await page.evaluate(()=>localStorage.getItem('lok-lingu-count-start')),'1000001');
    await page.getByText('un millón uno',{exact:true}).first().waitFor();
    await page.goto(origin+'/library');
    const search=page.getByRole('textbox',{name:'Search vocabulary'});
    await search.fill('coracao');
    await page.getByText('coração',{exact:true}).first().waitFor();
    await search.fill('shan');
    await page.getByText('山',{exact:true}).first().waitFor();
    const star=page.getByRole('button',{name:'Star 山',exact:true}).first();
    await star.click();
    await page.getByRole('button',{name:'Starred',exact:true}).click();
    await page.getByRole('button',{name:'Unstar 山',exact:true}).first().waitFor();
    await page.getByRole('button',{name:'Unstar 山',exact:true}).first().click();
    await page.getByText('No words match — try a different search or filter.').waitFor();
    await page.getByRole('button',{name:'Show all words',exact:true}).click();
    assert.equal(await search.inputValue(),'');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Library overflow at '+width);
    assert.deepEqual(pageErrors,[],'Unexpected app errors at '+width);
    console.log('PASS: '+width+'×'+height+' Number Lab, Voice/Draw launch, library search, no horizontal overflow.');
    await page.close();
  }
}finally{await browser.close();await new Promise(resolve=>server.httpServer.close(resolve));}
