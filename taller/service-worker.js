/* Taller de cajitas: hace que se pueda instalar como app y que abra aunque la señal ande mal.
   - La página y los archivos chicos: primero la red (siempre la última versión) y, si no hay señal, la copia guardada.
   - Los papeles y stickers (carpeta d/, que nunca cambian): primero la copia guardada, así no gasta datos.
   Todo lo que se guarda ya viene cifrado; acá no hay ninguna contraseña. */
const CACHE = 'taller-v1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.json', 'icono-192.png', 'icono-512.png']).catch(() => {}))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('taller-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  const guardar = resp => { if (resp && resp.ok) { const copia = resp.clone(); caches.open(CACHE).then(c => c.put(r, copia)).catch(() => {}); } return resp; };
  if (u.pathname.includes('/d/')) e.respondWith(caches.match(r).then(c => c || fetch(r).then(guardar)));
  else e.respondWith(fetch(r).then(guardar).catch(() => caches.match(r, { ignoreSearch: true }).then(c => c || Response.error())));
});
