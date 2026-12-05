// Generated constants below are provided by the Vite build plugin.
// The cache contains only this build's public static files, never personal data.
const SHELL = 'loklingu-shell-' + BUILD_ID;
const ROOT = new URL(self.registration.scope);
const paths = new Set(ASSET_PATHS.map(p => new URL(p, ROOT).pathname));
const home = new URL('index.html',ROOT).href;
const publicRoute = path => {
  const relative=path.slice(ROOT.pathname.length).replace(/\/$/,'');
  return ROUTES.includes(relative);
};
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(SHELL);
    try {
      // No skipWaiting here: an active lesson must not change builds unexpectedly.
      await cache.addAll(ASSET_PATHS.map(path=>new Request(new URL(path,ROOT),{cache:'reload',credentials:'same-origin'})));
    } catch(error) {
      await caches.delete(SHELL);
      throw error;
    }
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    // Keep the immediately previous cache for other tabs still using old hashes.
    const previous=keys.filter(k=>k.startsWith('loklingu-shell-')&&k!==SHELL);
    await Promise.all(previous.slice(0,-1).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message',event=>{
  if(event.data?.type==='LOK_OFFLINE_ACTIVATE')event.waitUntil(self.skipWaiting());
  if(event.data?.type==='LOK_OFFLINE_STATUS'&&event.ports?.[0]){
    event.waitUntil((async()=>{
      let present=0;
      try{
        const cache=await caches.open(SHELL);
        const urls=new Set((await cache.keys()).map(r=>r.url));
        present=ASSET_PATHS.filter(p=>urls.has(new URL(p,ROOT).href)).length;
      }catch{}
      event.ports[0].postMessage({ready:present===ASSET_PATHS.length,build:BUILD_ID,assets:ASSET_PATHS.length,present});
    })());
  }
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname)||url.search)return;
  if(request.mode==='navigate'&&publicRoute(url.pathname)){
    // Serve one consistent version of HTML + hashed assets. New builds activate
    // only when clients close or the player explicitly requests an update.
    event.respondWith((async()=>{
      const cache=await caches.open(SHELL);
      return await cache.match(home)??fetch(request);
    })());
    return;
  }
  if(paths.has(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(SHELL);
      return await cache.match(request)??fetch(request);
    })());
  }
  else if(url.pathname.startsWith(ROOT.pathname+'assets/')&&/[-.][A-Za-z0-9_-]{6,}\.(?:js|css|woff2?|ttf|svg|png|webp|jpg|jpeg|json|mp3|ogg)$/.test(url.pathname)){
    event.respondWith((async()=>{
      const keys=(await caches.keys()).filter(k=>k.startsWith('loklingu-shell-')&&k!==SHELL).reverse();
      for(const k of keys){const previous=await caches.open(k);const found=await previous.match(request);if(found)return found;}
      return fetch(request);
    })());
  }
  // API, update feed, OCR downloads and account scripts are never cached here.
});
