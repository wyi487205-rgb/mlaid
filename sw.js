// 把页面存进手机：先用存好的那份，有网时在后台换成新的，下次打开生效
const CACHE = 'mlaid-1', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('mlaid-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(self.registration.scope)) return;
  const key = r.mode === 'navigate' ? self.registration.scope : r.url;
  const fresh = fetch(key, { cache: 'no-cache' }).then(async a => { if (a.ok) await (await caches.open(CACHE)).put(key, a.clone()); return a; });
  e.respondWith(caches.match(key).then(hit => hit || fresh)); e.waitUntil(fresh.catch(() => {}));
});
