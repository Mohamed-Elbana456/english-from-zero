/* أوفلاين: الموقع بيفتح من غير نت بعد أول زيارة.
   الصفحة نفسها بتتجاب من النت الأول (عشان التحديثات توصلك)، ولو مفيش نت بترجع من الكاش. */
const CACHE='munjez-english-v2';
const FILES=['./','./index.html','./sw.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==location.origin)return; // البروكسي مايتخزنش
  const isPage=(req.mode==='navigate')||/\.html?$/.test(url.pathname)||url.pathname.endsWith('/');
  if(isPage){
    e.respondWith(
      fetch(req).then(res=>{
        const copy=res.clone();
        caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});
        return res;
      }).catch(()=>caches.match(req).then(hit=>hit||caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(req).then(hit=>{
      if(hit)return hit;
      return fetch(req).then(res=>{
        const copy=res.clone();
        caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});
        return res;
      });
    })
  );
});
