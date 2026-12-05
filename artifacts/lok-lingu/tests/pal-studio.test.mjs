import test from 'node:test';
import assert from 'node:assert/strict';
import {STUDIO_PALS,STUDIO_PALETTES,studioTotalWords,studioPaletteUnlocked,studioUnlockProgress} from '../src/lib/pal-studio.ts';
import {readFileSync} from 'node:fs';
test('Pal Studio milestone gates count known languages, never tokens, unknown keys or malformed progress',()=>{
 const values={'lok-lingu-lifetime-es':'15','lok-lingu-lifetime-fr':'15','lok-lingu-lifetime-ja':'bad','lok-lingu-lifetime-hi':'-5','lok-lingu-lifetime-tokens':'90000','lok-lingu-lifetime-nope':'9000'};
 const total=studioTotalWords({getItem:k=>values[k]??null});
 assert.equal(total,30);assert.equal(studioPaletteUnlocked('theme-peach-radio',total),true);assert.equal(studioPaletteUnlocked('theme-amber-orbit',total),false);
 assert.equal(studioPaletteUnlocked('theme-neon',total),true);assert.equal(studioTotalWords({getItem(){throw Error('blocked')}}),0);
 assert.deepEqual(studioUnlockProgress(75,30),{remaining:45,percent:40,unlocked:false});
 assert.equal(studioUnlockProgress(0,0).percent,100);
});
test('all mascots have matching roadmap and companion unlocks, and palettes have root CSS',()=>{
 const roadmap=readFileSync(new URL('../src/lib/roadmap.ts',import.meta.url),'utf8');
 const hooks=readFileSync(new URL('../src/hooks/use-celebration.ts',import.meta.url),'utf8');
 const css=readFileSync(new URL('../src/index.css',import.meta.url),'utf8');
 for(const p of STUDIO_PALS){assert.ok(roadmap.includes("title: '"+p.name+"'"));assert.ok(hooks.includes("{ at: "+p.at+", id: '"+p.id+"' }"));}
 for(const p of STUDIO_PALETTES)assert.ok(css.includes(':root.'+p.id));
 assert.equal(new Set(STUDIO_PALS.map(p=>p.id)).size,4);
 assert.equal(new Set(STUDIO_PALETTES.map(p=>p.id)).size,4);
});
