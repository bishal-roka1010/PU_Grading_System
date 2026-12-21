/* Migration only: retire the prior academic planner's offline cache. */
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('pu-planner-')).map(k=>caches.delete(k)));
 await self.clients.claim();
 await self.registration.unregister();
})()));
