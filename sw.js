/* 離線使用：網頁先給手機裡存的版本，馬上打開；新版由網頁自己在背景抓（?fresh），雲端紀錄不經過這裡 */
const C = 'jingang-v1', FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'favicon-48.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jingang-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.search && e.request.mode !== 'navigate') return;
  const page = e.request.mode === 'navigate', key = page ? './' : e.request;
  if (!page && !FILES.includes(u.pathname.split('/').pop())) return;
  e.respondWith(caches.match(key).then(hit => hit || fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(key, k)); } return r; })));
});
