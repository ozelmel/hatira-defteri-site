/* Çevrimdışı açılış: önce önbellek, arkada yenile. Kişisel veri burada tutulmaz. */
const AD = 'hatira-9', DOSYA = ['index.html', 'yazi.css', 'stil.css', 'veri.js', 'depo.js', 'cizim.js', 'araclar.js', 'uygulama.js', 'simge.svg'];
addEventListener('install', e => e.waitUntil(caches.open(AD).then(c => c.addAll(DOSYA)).then(() => skipWaiting())));
addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== AD).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(AD).then(async c => {
    const v = await c.match(e.request, { ignoreSearch: true }), yeni = fetch(e.request).then(r => { if (r.ok) c.put(u.pathname, r.clone()); return r; });
    if (v) { e.waitUntil(yeni.catch(() => {})); return v; } return yeni;
  }));
});
