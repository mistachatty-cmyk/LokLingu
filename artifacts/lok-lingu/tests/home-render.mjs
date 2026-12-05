import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {Router} from 'wouter';
import assert from 'node:assert/strict';
const data=new Map([['lok-lingu-lang','es'],['lok-lingu-cat','verbs'],['lok-lingu-onboarding-seen','true'],['lok-lingu-username','Guest']]);
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),get length(){return data.size},key:i=>[...data.keys()][i]??null};
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try{
 const {default:Home}=await server.ssrLoadModule('/src/pages/home.tsx');
 const {LokUpdaterProvider}=await server.ssrLoadModule('/src/hooks/use-lok-updater.tsx');
 const {catalogLanguageTotal,catalogWordCount}=await server.ssrLoadModule('/src/lib/catalog-metadata.ts');
 const client=new QueryClient();
 const markup=renderToStaticMarkup(React.createElement(QueryClientProvider,{client},React.createElement(Router,{ssrPath:'/'},React.createElement(LokUpdaterProvider,null,React.createElement(Home)))));
 for(const label of ['Learning modes','Voice','Draw','Classic','Studio','Number Lab','Study Desk','Phrasebook','Lok Updater','Pal Studio',catalogLanguageTotal('es')+' entries',catalogWordCount('es','verbs')+' entries','Endless counting'])assert.ok(markup.includes(label),label);
 console.log('PASS: home renders current counts, learning modes, Classic/Studio, and tool links using lightweight metadata.');
}finally{await server.close();}
