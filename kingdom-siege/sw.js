const prefix='kingdom-siege:'+self.registration.scope+':',current=prefix+'0.1.1';
const files=['./index.html','./game.js','./manifest.webmanifest','./sprites.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(current).then(c=>c.addAll(files.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==current)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{let r=e.request,u=new URL(r.url),scope=new URL(self.registration.scope);if(r.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;let p=u.pathname===scope.pathname?'./index.html':files.find(f=>new URL(f,scope).pathname===u.pathname);if(p)e.respondWith(caches.open(current).then(c=>c.match(p)).then(hit=>hit||fetch(r)))});
