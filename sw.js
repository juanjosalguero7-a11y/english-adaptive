const CACHE="evolve-v50";
const ASSETS=["./","./index.html","./immersive.css","./evolve-system.css","./world3d.js","./app.js","./diagnostic.js","./adaptive-content.js","./learning-engine.js","./curriculum.js","./game-systems.js","./evolve.js","./local-ai.js","./quest-engine.js","./review-engine.js","./domain-engine.js","./manifest.webmanifest","./icon.svg"];

self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(ASSETS);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin)return;

  event.respondWith((async()=>{
    try{
      const response=await fetch(request,{cache:"no-store"});
      if(response&&response.status===200&&response.type==="basic"){
        const cache=await caches.open(CACHE);
        await cache.put(request,response.clone());
      }
      return response;
    }catch(error){
      const cached=await caches.match(request);
      if(cached)return cached;
      if(request.mode==="navigate"){
        return (await caches.match("./index.html"))||Response.error();
      }
      return Response.error();
    }
  })());
});