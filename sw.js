const CACHE='shizi-write-49684523cfbf2f';
const FILES=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
const addr=s=>new URL(s,self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(k=>new Request(addr(k),{cache:'reload'})));
 const html=await cache.match(addr('index.html'));
 if(!html||!(await html.text()).includes('id="offlineInfo"'))throw Error('invalid shell');
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith('shizi-write-')&&key!==CACHE)await caches.delete(key);
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin)return;
 const key=u.href.split('?')[0];
 if(key===addr('offline-status')){e.respondWith((async()=>{
  let c=await caches.open(CACHE);
  return new Response((await c.match(addr('index.html')))?'cached':'missing',{headers:{'Cache-Control':'no-store'}})
 })());return}
 const entry=(key===addr('./')||key===addr('write.html'))?'index.html':FILES.find(k=>key===addr(k));
 if(entry)e.respondWith((async()=>{
  const c=await caches.open(CACHE);
  const saved=await c.match(addr(entry));
  if(entry==='index.html'&&e.request.mode==='navigate'&&saved){
   try{
    const live=await Promise.race([fetch(e.request,{cache:'no-store'}),new Promise(done=>setTimeout(()=>done(null),2500))]);
    if(live&&live.ok&&!live.redirected&&(await live.clone().text()).includes('id="offlineInfo"'))return live;
   }catch{}
  }
  return saved||fetch(e.request);
 })())
});
