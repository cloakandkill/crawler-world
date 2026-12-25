/* Keeps the game fresh and lets it open with a bad signal: it always asks
   the site first and only uses its saved copy when the site can't be reached.
   It only ever touches Crawler World's own files and its own saved copies
   (EPIC lives on the same address and has saved copies of its own). */
const CACHE = 'crawler-world-files-v1', HOME = new URL('./', self.location).href;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('crawler-world-files-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(HOME)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = r.url.split('?')[0];
    try { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000), a = await fetch(r.url, { cache: 'no-cache', signal: stop.signal }); clearTimeout(t); if (a.ok && !key.endsWith('version.json')) c.put(key, a.clone()); return a; }
    catch (err) { const old = await c.match(key) || (r.mode === 'navigate' ? await c.match(HOME) : null); if (old) return old; throw err; }
  })());
});
