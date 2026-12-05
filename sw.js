const C="gecermi-v13";
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const q=e.request;if(q.method!=="GET")return;
  if(q.mode==="navigate"){
    // Sayfa: önce internetten (güncel sürüm), yoksa önbellekten
    e.respondWith(fetch(q.url,{cache:"no-cache"}).then(r=>{
      // Yönlendirilmiş yanıtı sayfaya vermek bazı Android tarayıcılarda boş ekrana yol açar
      const out=r.redirected?new Response(r.body,{status:r.status,statusText:r.statusText,headers:r.headers}):r;
      if(r.ok){const c2=out.clone();caches.open(C).then(c=>c.put("./",c2))}
      return out;
    }).catch(()=>caches.match("./").then(m=>m||fetch(q))));
    return;
  }
  e.respondWith(caches.open(C).then(async c=>{
    const hit=await c.match(q,{ignoreSearch:true});
    const net=fetch(q).then(r=>{if(r&&(r.ok||r.type==="opaque"))c.put(q,r.clone());return r}).catch(()=>hit);
    return hit||net;
  }));
});
