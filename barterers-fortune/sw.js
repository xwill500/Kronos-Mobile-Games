const prefix='barterers-fortune:'+self.registration.scope+':',cacheName=prefix+'0.7.0-touch';
const files=['./index.html','./sprites.js','./engine.js','./ui.js','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(files.map(u=>new Request(u,{cache:'reload'}))).then(()=>self.skipWaiting()))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;let p=r.mode==='navigate'?'./index.html':files.find(f=>new URL(f,self.registration.scope).href===r.url);if(p)e.respondWith(caches.open(cacheName).then(c=>c.match(p)).then(v=>v||fetch(r)))});


