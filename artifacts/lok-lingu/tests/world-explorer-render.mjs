// Server-render the actual explorer components. This catches import/render
// regressions and missing labels without needing a browser binary.
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import assert from 'node:assert/strict';
const server=await createServer({server:{middlewareMode:true,watch:null},appType:'custom'});
try {
  const {WorldExplorer}=await server.ssrLoadModule('/src/components/world-explorer.tsx');
  const {ADVENTURES}=await server.ssrLoadModule('/src/data/adventures.ts');
  const {WORLD_DISCOVERIES}=await server.ssrLoadModule('/src/data/world-discoveries.ts');
  for(const a of ADVENTURES) {
    const markup=renderToStaticMarkup(React.createElement(WorldExplorer,
      {adventure:a,playerX:20,playerColor:'#68b7bd',onMove(){},
       collected:[WORLD_DISCOVERIES[a.id][0].id],onDiscover(){return true}}));
    for(const s of WORLD_DISCOVERIES[a.id]) assert.ok(markup.includes('Explore '+s.object),a.id);
    assert.ok(markup.includes('Meet '+a.npc),a.id);
    assert.ok(markup.includes('1/2 found'),a.id);
  }
  const {WorldAtlas}=await server.ssrLoadModule('/src/components/world-atlas.tsx');
  const atlas=renderToStaticMarkup(React.createElement(WorldAtlas,{passport:{},onArrive(){}}));
  for(const a of ADVENTURES) assert.ok(atlas.includes(a.place));
  const {WorldVoiceAnswer}=await server.ssrLoadModule('/src/components/world-voice-answer.tsx');
  const voice=renderToStaticMarkup(React.createElement(WorldVoiceAnswer,{lang:'es',target:'Buenos días',correct:false,onAccept(){},onFallback(){},onActive(){}}));
  assert.ok(voice.includes('Speak response')&&voice.includes('Use phrase choices instead'));
  console.log('PASS: Eight explorers, full atlas, and voice fallback controls render.');
} finally { await server.close(); }
