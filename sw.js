/* Gemmer Talerstolen på enheden, så den åbner uden internet. Prædikener kommer aldrig herigennem. */
const NAVN = 'talerstolen-aa792aa6b8f0', FILER = ['./', './manifest.webmanifest', './ikon-180.png', './ikon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAVN);
  for (const f of FILER) {
    const r = await fetch(f, { cache: 'reload' });
    if (!r.ok) throw Error(f);
    await c.put(f, new Response(await r.blob(), { headers: { 'Content-Type': r.headers.get('Content-Type') || '' } }));
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('talerstolen-') && k !== NAVN) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(NAVN);
    return await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) || fetch(e.request);
  })());
});
