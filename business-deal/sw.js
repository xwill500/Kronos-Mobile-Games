// Business Deal owns a cache scoped to its own directory.
const prefix='business-deal:'+self.registration.scope+':';
const current=prefix+'1.4.1-touch';
const files=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(current).then(cache=>cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==current)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const request=event.request,url=new URL(request.url),scope=new URL(self.registration.scope);if(request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;const path=url.pathname===scope.pathname?'./index.html':files.find(file=>new URL(file,scope).pathname===url.pathname);if(!path)return;event.respondWith(caches.open(current).then(cache=>cache.match(path)).then(hit=>hit||fetch(request)))});

