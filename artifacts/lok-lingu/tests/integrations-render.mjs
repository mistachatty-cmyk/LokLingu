import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Router } from 'wouter';
import assert from 'node:assert/strict';
const map=new Map([['lok-lingu-local-scores',JSON.stringify([{id:1,userId:1,language:'es',category:'food',count:12,createdAt:'2026-12-04T00:00:00.000Z'}])]]);
globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),get length(){return map.size},key:i=>[...map.keys()][i]??null};
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try{
 const {default:Integrations}=await server.ssrLoadModule('/src/pages/integrations.tsx');
 const {default:Leaderboard}=await server.ssrLoadModule('/src/pages/leaderboard.tsx');
 const {default:Stats}=await server.ssrLoadModule('/src/pages/stats.tsx');
 const render=(Component,path)=>renderToStaticMarkup(React.createElement(Router,{ssrPath:path},React.createElement(Component)));
 const integration=render(Integrations,'/integrations');
 for(const label of ['Connections &amp; privacy','Off by default','Not connected','Checkout unavailable','Global rankings','Lok Updater','Share anonymous guest playtime','Device dependent'])assert.ok(integration.includes(label),label);
 map.set('gsix.loklingu.guest-playtime.v1','true');assert.ok(render(Integrations,'/integrations').includes('Enabled by preference'));
 assert.ok(render(Leaderboard,'/leaderboard').includes('Global rankings await verified GSix accounts.'));
 assert.ok(render(Stats,'/stats').includes('Guest'));
 console.log('PASS: Integration capabilities, opt-in preference, local-only leaderboard and guest stats render without an API.');
}finally{await server.close();}
