import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Router} from 'wouter';
import assert from 'node:assert/strict';
globalThis.localStorage={getItem:k=>k==='lok-lingu-lang'?'es':null,setItem(){},removeItem(){},get length(){return 0},key(){return null}};
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try {
 const {default:Everyday}=await server.ssrLoadModule('/src/pages/everyday-numbers.tsx');
 const markup=renderToStaticMarkup(React.createElement(Router,{ssrPath:'/numbers/everyday'},React.createElement(Everyday)));
 for(const label of ['Everyday Numbers','Ordinal numbers','Clock times','Currency','First to tenth','primero','Practice this deck','Native-language review pending','Spanish'])assert.ok(markup.includes(label),label);
 console.log('PASS: Everyday Numbers renders language picker, three study decks, ordinal forms, practice action and editorial status.');
}finally{await server.close();}
