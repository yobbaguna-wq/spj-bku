// Service worker: membuat aplikasi tetap terbuka tanpa internet.
const VERSI = 'spj-bku-v23';
const INTI = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png?v=128', './icons/icon-512.png?v=128',
  './icons/maskable-512.png?v=128', './icons/apple-touch-icon.png?v=128', './icons/favicon-64.png?v=128'];
const CDN = ['https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(INTI).then(() =>
    Promise.all(CDN.map(u => fetch(u, {mode: 'cors'}).then(r => r.ok && c.put(u, r)).catch(() => {}))))));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  // Halaman: ambil versi terbaru bila online, pakai cache bila offline.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r.url, {cache: 'no-store'}).then(res => { const c = res.clone(); caches.open(VERSI).then(x => x.put('./index.html', c)); return res; })
      .catch(() => caches.match('./index.html')));
    return;
  }
  // File lain (ikon, font, pembaca PDF): cache dulu, lalu jaringan.
  e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
    if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(VERSI).then(x => x.put(r, c)); }
    return res;
  })));
});
