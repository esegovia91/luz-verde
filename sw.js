/* Luz Verde sin internet: guarda la app y sus librerías en el teléfono.
   Los datos de cada persona no pasan por aquí: viven en localStorage. */
const CACHE = 'luz-verde-1';
const C = 'https://cdnjs.cloudflare.com/ajax/libs/', J = 'https://cdn.jsdelivr.net/npm/';
const PROPIOS = ['./', 'manifest.webmanifest', 'icono-180.png', 'icono-192.png', 'icono-512.png'];
const LIBS = [
  [C + 'react/18.3.1/umd/react.production.min.js', 'cors'],
  [C + 'react-dom/18.3.1/umd/react-dom.production.min.js', 'cors'],
  [J + 'htm@3.1.1/dist/htm.umd.js', 'cors'],
  [J + 'lucide@0.468.0/dist/umd/lucide.min.js', 'cors'],
  ['https://cdn.tailwindcss.com/3.4.17', 'no-cors'],
];
const sirve = r => r && (r.ok || r.type === 'opaque');

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(PROPIOS);
  await Promise.all(LIBS.map(async ([url, mode]) => { try { const r = await fetch(url, { mode }); if (sirve(r)) await c.put(url, r); } catch (x) { /* se guardará al usarla */ } }));
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('luz-verde-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  if (q.mode === 'navigate') {
    /* Primero la red, para recibir mejoras; si tarda o no hay, la copia guardada. */
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const red = fetch(q).then(r => { if (r.ok) c.put('./', r.clone()); return r; });
      const espera = new Promise(ok => setTimeout(ok, 4000));
      try { const r = await Promise.race([red, espera]); if (r && r.ok) return r; } catch (x) { /* sin conexión */ }
      red.catch(() => {});
      return (await c.match('./')) || red;
    })());
    return;
  }
  const lib = LIBS.some(l => l[0] === q.url), propio = u.origin === location.origin && PROPIOS.some(p => u.pathname.endsWith('/' + p));
  if (!lib && !propio) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), g = await c.match(q.url);
    if (g) return g;
    const r = await fetch(q); if (sirve(r)) c.put(q.url, r.clone()); return r;
  })());
});
