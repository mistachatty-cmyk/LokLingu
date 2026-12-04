import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Router} from 'wouter';
import assert from 'node:assert/strict';
globalThis.localStorage={getItem:k=>k==='lok-lingu-lang'?'es':null,setItem(){},removeItem(){},get length(){return 0},key(){return null}};
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try {
  const {default:Phrasebook}=await server.ssrLoadModule('/src/pages/phrasebook.tsx');
  const phrase=renderToStaticMarkup(React.createElement(Router,{ssrPath:'/phrases'},React.createElement(Phrasebook)));
  for(const label of ['Phrasebook','Conversation Missions','First conversation','On the move','At the café','At work','Shopping','At the hotel','Asking for help','Meeting friends','Practice these phrases','6 mastered','Native-language review pending','Spanish','Podría hablar'])assert.ok(phrase.includes(label),label);
  const {default:Decimals}=await server.ssrLoadModule('/src/pages/decimal-lab.tsx');
  const decimal=renderToStaticMarkup(React.createElement(Router,{ssrPath:'/numbers/decimals'},React.createElement(Decimals)));
  for(const label of ['Decimal Lab','12.050','doce coma cero cinco cero','Read and convert','Start challenge','100 digits','Spanish'])assert.ok(decimal.includes(label),label);
  console.log('PASS: Phrasebook and Decimal Lab render with context, language, exact readings, practice and draft labels.');
}finally{await server.close();}
