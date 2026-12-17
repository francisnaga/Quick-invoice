const V='quickinvoice-v12';
const CORE=['/','/manifest.webmanifest','/sync.js','/icon-192.png','/icon-512.png','/icon-maskable-512.png','/apple-touch-icon.png','/logo/mark.svg','/logo/favicon.svg','/fonts/Geist-Variable.woff2','/fonts/Naira-Variable.woff2','/fonts/Cormorant-Bold.woff2','/fonts/Cormorant-MediumItalic.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Immutable assets: cache-first for instant offline loads. Navigations/HTML: fast network-with-timeout fallback to cache.
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin)return;
  const staticAsset=/^\/(fonts|logo)\/|^\/(icon-|apple-touch-icon\.png|manifest\.webmanifest)/.test(u.pathname);
  if(staticAsset){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(ch=>ch.put(r,c)).catch(()=>{})}return res})));
    return;
  }
  e.respondWith((async()=>{
    const cache=await caches.open(V),cached=await cache.match(r,{ignoreSearch:true})||(r.mode==='navigate'?await cache.match('/'):null);
    const net=fetch(r).then(res=>{if(res&&res.ok)cache.put(r.mode==='navigate'?'/':r,res.clone()).catch(()=>{});return res});
    if(!cached)return net;
    try{
      return await Promise.race([net,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),1200))]);
    }catch{
      return cached;
    }
  })());
});
