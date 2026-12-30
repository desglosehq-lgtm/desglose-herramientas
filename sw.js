/* Con señal trae la versión nueva; sin señal (o muy lenta) usa la copia guardada. */
const CACHE = 'desglose-v1';
const ARCHIVOS = ['./', 'index.html', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('desglose-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const red = fetch(req, {cache: 'no-cache'}).then((res) => { if (res.ok) { const copia = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copia))); } return res; });
  const guardada = () => caches.match(req, {ignoreSearch: true}).then((r) => r || (req.mode === 'navigate' ? caches.match('index.html') : undefined));
  e.respondWith(new Promise((ok, mal) => {
    const reloj = setTimeout(() => guardada().then((r) => r && ok(r)), 3000);
    red.then((res) => { clearTimeout(reloj); ok(res); }).catch(() => { clearTimeout(reloj); guardada().then((r) => (r ? ok(r) : mal(new Error('sin conexión')))); });
  }));
});
