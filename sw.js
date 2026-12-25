/* Keeps the game fresh and lets it open with a bad signal: it always asks
   the site first and only uses its saved copy when the site can't be reached.
   For some minutes after an update the site can still hand out old files next to
   new ones, and a mix doesn't run. So every file is asked for with the number of
   the build (version.json) behind it: that always gets the new one.
   It only ever touches Crawler World's own files and its own saved copies
   (EPIC lives on the same address and has saved copies of its own). */
const CACHE = 'crawler-world-files-v1', HOME = new URL('./', self.location).href, NUMBER = HOME + 'version.json?saved';
let build = null;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('crawler-world-files-') && k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));
const ask = async (url, how, ms) => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), ms); try { return await fetch(url, { ...how, signal: stop.signal }); } finally { clearTimeout(t); } };
/* the newest build, looked up each time the game is opened. All files of one visit get the same number */
const look = async () => { const c = await caches.open(CACHE); try { const a = await ask(`${HOME}version.json?t=${Date.now()}`, { cache: 'no-store' }, 4000); if (a.ok) { const b = (await a.json()).build; await c.put(NUMBER, new Response(b)); return b; } } catch (err) { /* no signal */ } return (await (await c.match(NUMBER))?.text()) || ''; };
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || !r.url.startsWith(HOME)) return; if (r.url.includes('version.json')) return;
  if (r.mode === 'navigate' || !build) build = r.mode === 'navigate' ? look() : caches.open(CACHE).then((c) => c.match(NUMBER)).then((a) => (a ? a.text() : look()));
  e.respondWith((async () => {
    const c = await caches.open(CACHE), key = r.url.split('?')[0], v = await build, code = r.mode === 'navigate' || /\.(m?js|jsonl?|css|html)$/.test(key);   // pictures and models are fine a little old, and too big to fetch again for every update
    try {
      const a = v && code ? await ask(`${key}?v=${v}`, {}, 9000) : await ask(r.url, { cache: 'no-cache' }, 9000); if (a.ok) c.put(key, a.clone());
      return new Response(a.body, { status: a.status, statusText: a.statusText, headers: a.headers });   // without the ?v= in its address, so pages and files keep their own
    } catch (err) { const old = await c.match(key) || (r.mode === 'navigate' ? await c.match(HOME) : null); if (old) return old; throw err; }
  })());
});
