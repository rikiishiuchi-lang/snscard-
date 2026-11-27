const C = 'snscard-e53099c3', FILES = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const page = e.request.mode === 'navigate' || /index\.html$|\/$/.test(new URL(e.request.url).pathname);
  const save = r => { if (r.ok) { const c2 = r.clone(); caches.open(C).then(c => c.put(e.request, c2)); } return r; };
  /* 画面本体は電波があれば必ず最新 (3 秒で諦めて保存分)。アイコンなどは保存分を優先 */
  if (page) e.respondWith(Promise.race([fetch(e.request, {cache: 'no-cache'}).then(save), new Promise((_, no) => setTimeout(no, 3000))]).catch(() => caches.match(e.request).then(h => h || caches.match('index.html'))));
  else e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(save)));
});
