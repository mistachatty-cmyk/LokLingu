import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import assert from 'node:assert/strict';
import { Router } from 'wouter';
const map=new Map([['lok-lingu-lang','es'],['lok-lingu-count-start','1000000000000000']]);
globalThis.localStorage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),get length(){return map.size},key:i=>[...map.keys()][i]??null};
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try{
  const {FALLBACK_WORDS}=await server.ssrLoadModule('/src/lib/offline-data.ts');
  const total=Object.values(FALLBACK_WORDS).flatMap(Object.values).reduce((n,v)=>n+v.length,0).toLocaleString('en-US');
  const {default:Numbers}=await server.ssrLoadModule('/src/pages/numbers.tsx');
  const {getGetLanguagesQueryKey}=await server.ssrLoadModule('/@fs/'+new URL('../../../lib/api-client-react/src/generated/api.ts',import.meta.url).pathname);
  const client=new QueryClient();
  client.setQueryData(getGetLanguagesQueryKey(),[{code:'xx',name:'Example unsupported language',categories:['numbers']}]);
  const markup=renderToStaticMarkup(React.createElement(QueryClientProvider,{client},React.createElement(Router,{ssrPath:"/numbers"},React.createElement(Numbers))));
  for(const label of ['Number Lab','Digit-by-digit reading','Count by voice','Count by drawing','Device readiness',total,'Explore by place value','Localized numeral','Spanish','French','Japanese','Hindi','Vietnamese','Not supported','Example unsupported language'])assert.ok(markup.includes(label),label);
  const {default:Library}=await server.ssrLoadModule('/src/pages/library.tsx');
  const library=renderToStaticMarkup(React.createElement(Router,{ssrPath:'/library'},React.createElement(Library)));
  for(const label of ['LokLibrary',total,'Search vocabulary','Page 1 of','Exact matches appear first','Filter by study progress','Starred','Not studied','Practiced','native-language review is pending'])assert.ok(library.includes(label),label);
  console.log('PASS: Library renders the expanded searchable catalog and pagination.');
  console.log('PASS: Number Lab renders the large-number preview, vocabulary totals, Voice/Draw launches and supported/unsupported status.');
} finally {await server.close();}
