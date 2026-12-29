// Increment this version whenever a cached file changes.
const prefix = 'kronos-launcher:' + self.registration.scope + ':';
const current = prefix + '16';
const files = ['./index.html','./boot-animations.js','./launcher.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./garden-mafia/icon-192.png','./mystery-manor/icon-192.png','./barterers-fortune/icon.svg','./motori-imperiale/icon-192.png','./fibonacci-tic-tac-toe/icon-192.png','./liars-dice/icon-192.png','./kings-crossing/icon-192.png','./business-deal/icon-192.png','./kingdom-siege/icon-192.png','./mancala/icon-192.png','./market-exploitation/icon-192.png'];
self.addEventListener('install', event => event.waitUntil(
  caches.open(current).then(cache => cache.addAll(files.map(url => new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== current) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const root = self.registration.scope;
  if (request.method !== 'GET' || !url.href.startsWith(root)) return;
  const path = url.pathname === new URL(root).pathname ? './index.html' : files.find(file => new URL(file,root).pathname === url.pathname);
  if (path) event.respondWith(caches.open(current).then(cache => cache.match(path)).then(hit => hit || fetch(request)));
});
