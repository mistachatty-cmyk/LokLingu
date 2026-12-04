import {createServer} from 'vite';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {Router} from 'wouter';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const server=await createServer({optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,watch:null},appType:'custom'});
try {
  const {default:Updates}=await server.ssrLoadModule('/src/pages/updates.tsx');
  const {LokUpdaterProvider}=await server.ssrLoadModule('/src/hooks/use-lok-updater.tsx');
  const markup=renderToStaticMarkup(React.createElement(Router,{ssrPath:'/updates'},React.createElement(LokUpdaterProvider,null,React.createElement(Updates))));
  for(const label of ['Lok Updater','Installed build','Check now','Mark all read','Search release notes','Release history','Candidate','not confirmed live','25,342','Explore GSix Arcade updates'])assert.ok(markup.includes(label),label);
  const {ArcadeUpdaterPanel}=await server.ssrLoadModule('/src/components/arcade-updater-panel.tsx');
  const registry=JSON.parse(readFileSync(new URL('../../../docs/lok-updater/arcade-registry.json',import.meta.url),'utf8'));
  const arcade=renderToStaticMarkup(React.createElement(ArcadeUpdaterPanel,{apps:registry.apps}));
  assert.ok(arcade.includes('19 catalog entries'));for(const app of registry.apps)assert.ok(arcade.includes(app.name.replaceAll("'","&#x27;")),app.name);
  console.log('PASS: Lok Updater page and all 19 arcade catalog entries render.');
} finally {await server.close();}
