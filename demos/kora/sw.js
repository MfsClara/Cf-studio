// Cache apenas dos arquivos públicos do aplicativo; nunca cache de API.
const PREFIX = 'kora-static:' + self.registration.scope + ':',
CACHE = PREFIX + 'v3';
const ASSETS = ['./', './index.html', './css/style.css', './js/config.js', './js/model.js', './js/sync.js', './js/app.js', './manifest.webmanifest', './assets/icon-192.png', './assets/icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
    const r = e.request;
    if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin)return;
    if (r.mode === 'navigate'){
        e.respondWith(fetch(r).catch (() => caches.open(CACHE).then(c => c.match('./index.html'))));
        return
    }
 // Atualiza a configuração pública online e usa cópia local somente se offline.
 if (new URL(r.url).pathname.endsWith('/js/config.js')){
        e.respondWith(fetch(r).then(resp => {
            if (resp.ok){
                const cp = resp.clone();
                caches.open(CACHE).then(c => c.put(r, cp))
            }
            return resp
        }).catch (() => caches.open(CACHE).then(c => c.match(r))));
        return
    }
    const allowed = ASSETS.slice(1).map(p => new URL(p, self.registration.scope).href);
    if (!allowed.includes(r.url))return;
    e.respondWith(caches.open(CACHE).then(c => c.match(r)).then(c => c || fetch(r)));
});
