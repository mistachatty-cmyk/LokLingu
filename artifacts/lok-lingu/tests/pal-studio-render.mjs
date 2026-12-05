import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Router} from 'wouter';
import assert from 'node:assert/strict';
const data=new Map([['lok-lingu-lifetime-es','75']]);
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),get length(){return data.size},key:i=>[...data.keys()][i]??null};
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try {
 const {default:Page}=await server.ssrLoadModule('/src/pages/pal-studio.tsx');
 const markup=renderToStaticMarkup(React.createElement(Router,{ssrPath:'/pal-studio'},React.createElement(Page)));
 for(const s of ['Pal Studio','Pebble','Miso','Orbit','Glimmer','Jade Tide','Peach Radio','Ultraviolet Garden','Amber Orbit','Equip Pebble','2/4 earned','Play with Pebble','no score or token changes'])assert.ok(markup.includes(s),s);
 assert.ok(markup.includes('aria-pressed'));
 const {TOKEN_SKINS,ownsSkin}=await server.ssrLoadModule('/src/lib/token-skins.ts');
 assert.equal(TOKEN_SKINS[0].id,'classic');for(const [id,level] of [['jade-shard',5],['peach-comet',12],['orbit-amber',20]]){assert.equal(ownsSkin(id,level-1),false);assert.equal(ownsSkin(id,level),true);}
 const {COMPANION_KITS}=await server.ssrLoadModule('/src/lib/companions.ts');
 for(const id of ['pebble','miso','orbit','glimmer'])assert.ok(COMPANION_KITS.some(k=>k.id===id&&k.glowOnStreak&&!k.collectible));
 console.log('PASS: Pal Studio renders; earned/locked states, new skin gates, Classic fallback and companion kits verified.');
}finally{await server.close();}
