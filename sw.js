/* Góndola · service worker (estándar caja de apps, plantilla/sw.js del repo home): la app abre sin señal.
   - Se registra como sw.js?v=<app-version>: cada Release lo reinstala, arma una copia nueva y borra la vieja.
   - Lo propio de la app (página, manifest, íconos) va PRIMERO A LA RED, revalidando la caché HTTP
     (GitHub Pages guarda 10 min); la copia guardada se usa solo sin conexión. Así, al abrir después
     de una actualización ya carga la última, y mientras está abierta avisa "Hay una versión nueva".
   - GitHub (versiones) y Google Apps Script (sincronización) van siempre por la red.
   - Tipografías, lector de códigos (ZXing) y catálogo SEPA se guardan aparte (RUNTIME, no se borra en cada versión). */
const PREFIJO = 'gondola-shell-';
const SHELL = PREFIJO + (new URL(self.location.href).searchParams.get('v') || 'dev');
const RUNTIME = 'gondola-runtime-v1';
const PRECACHE = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];
const FUERA = /(^|\.)github\.com$|googleusercontent\.com$|script\.google\.com$|api\.github\.com$/;
const CDN = /fonts\.(googleapis|gstatic)\.com$|cdn\.jsdelivr\.net$|unpkg\.com$|cdnjs\.cloudflare\.com$/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL)
    .then(c => c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== SHELL && k !== RUNTIME && k.startsWith('gondola-')).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Catálogo SEPA (rama catalogo): desde el celular si ya se consultó, actualizándose en segundo plano
  if (url.hostname === 'raw.githubusercontent.com' && url.pathname.includes('/catalogo/')) {
    e.respondWith(caches.open(RUNTIME).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || new Response('{}', { status: 504, headers: { 'Content-Type': 'application/json' } });
    }));
    return;
  }
  if (FUERA.test(url.hostname)) return;
  // Tipografías y librerías: primero el celular (no cambian), si no la red (y se guarda)
  if (CDN.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok || r.type === 'opaque') { const cp = r.clone(); caches.open(RUNTIME).then(c => c.put(req, cp)); }
      return r;
    })));
    return;
  }
  if (url.origin !== location.origin) return;
  // Lo propio: primero la red (revalidando); la copia guardada solo sin conexión
  const esPagina = req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname);
  e.respondWith(
    fetch(esPagina ? new Request(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : new Request(req, { cache: 'no-cache' }))
      .then(r => {
        if (r.ok) { const cp = r.clone(); caches.open(SHELL).then(c => c.put(esPagina ? './' : req, cp)); }
        return r;
      })
      .catch(() => caches.open(SHELL).then(async c =>
        (await c.match(esPagina ? './' : req, { ignoreSearch: true })) ||
        (esPagina ? new Response('<h1>Sin conexión</h1><p>Abrí Góndola una vez con conexión para poder usarla sin señal.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
                  : new Response('', { status: 504 }))
      ))
  );
});
