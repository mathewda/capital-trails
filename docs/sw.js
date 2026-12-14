const cacheName='capital-trails-v1'
self.oninstall=e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(['./','app.js','map.js','states.js','icon.png','manifest.json'])))
self.onfetch=e=>{
 if(e.request.url.startsWith(self.registration.scope))
 e.respondWith(fetch(e.request).catch(()=>caches.open(cacheName).then(c=>c.match(e.request))))
}
