// Keeps the calculator working offline. Online, the page is always fetched fresh.
const CACHE = 'calc-v1';
const FONT = 'https://fonts.googleapis.com/css2?family=Vazirmatn:wght@500;700;900&display=swap';
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']);
  try {
    const css = await fetch(FONT);
    await c.put(FONT, css.clone());
    const urls = [...new Set((await css.text()).match(/https:\/\/fonts\.gstatic\.com[^)'"]+/g) || [])];
    await c.addAll(urls);
  } catch {} // the page falls back to a system font
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('calc-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    if (e.request.mode === 'navigate') {
      try { const r = await fetch(e.request); if (r.ok) await c.put('./', r.clone()); return r; }
      catch { return (await c.match('./')) || Response.error(); }
    }
    return (await c.match(e.request)) || fetch(e.request);
  })());
});
