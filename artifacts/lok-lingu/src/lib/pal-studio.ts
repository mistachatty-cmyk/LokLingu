import { VOCAB_LANGS } from '../data/vocabulary-languages.ts';

/** Cosmetic rewards are earned on existing accepted-answer counters, not taps. */
export const STUDIO_PALS = [
  {id:'pebble',name:'Pebble',at:15,glyph:'🪨',color:'#8be2cf',accent:'#e4f6af',shape:'rock',quip:'One little word at a time.',detail:'A tiny crystal geode who cheers for your first steps.'},
  {id:'miso',name:'Miso',at:75,glyph:'🐱',color:'#ffc08b',accent:'#ff779f',shape:'cat',quip:'Look at you go!',detail:'A warmhearted night-market cat with a springy hello.'},
  {id:'orbit',name:'Orbit',at:150,glyph:'🪐',color:'#adb7ff',accent:'#75f4ff',shape:'planet',quip:'New words, new worlds.',detail:'A pocket planet with its own little ring system.'},
  {id:'glimmer',name:'Glimmer',at:350,glyph:'🦋',color:'#f4b3ff',accent:'#ffdc79',shape:'moth',quip:'Small wins light up the sky.',detail:'A luminous lantern moth who follows your progress.'},
] as const;
export const STUDIO_PALETTES = [
  {id:'theme-jade-tide',name:'Jade Tide',at:0,bg:'#071b20',surface:'#103139',primary:'#71ebd6',secondary:'#e2f39a',foreground:'#d9fff3',description:'Deep jade water and luminous sea glass.'},
  {id:'theme-peach-radio',name:'Peach Radio',at:30,bg:'#231528',surface:'#3b223a',primary:'#ffb993',secondary:'#ff8fc6',foreground:'#fff1e6',description:'Warm peach, rose quartz and midnight plum.'},
  {id:'theme-ultraviolet-garden',name:'Ultraviolet Garden',at:100,bg:'#12162e',surface:'#252b49',primary:'#b9baff',secondary:'#84eab9',foreground:'#eeeaff',description:'Lavender circuit traces and electric mint.'},
  {id:'theme-amber-orbit',name:'Amber Orbit',at:250,bg:'#211a13',surface:'#392d1c',primary:'#ffd47f',secondary:'#80e6ff',foreground:'#fff2d5',description:'Brushed gold and blue starlight.'},
] as const;
export type StudioPaletteId=typeof STUDIO_PALETTES[number]['id'];
export type StudioPal=typeof STUDIO_PALS[number];
export function studioTotalWords(storage?:Pick<Storage,'getItem'>):number{
 let total=0;
 try{const store=storage??localStorage;for(const lang of VOCAB_LANGS){const raw=store.getItem('lok-lingu-lifetime-'+lang);const n=raw?Number(raw):0;if(Number.isSafeInteger(n)&&n>0)total=Math.min(Number.MAX_SAFE_INTEGER,total+n);}}catch{return 0;}
 return total;
}
export function studioPaletteUnlocked(id:string,total:number):boolean{
 const p=STUDIO_PALETTES.find(p=>p.id===id);return !p||total>=p.at;
}
export function studioUnlockProgress(at:number,total:number){return {remaining:Math.max(0,at-total),percent:at===0?100:Math.min(100,Math.max(0,total/at*100)),unlocked:total>=at};}
