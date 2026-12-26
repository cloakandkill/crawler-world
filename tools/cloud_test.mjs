/* Online saves with one or two pretend phones and a pretend internet:   node tools/cloud_test.mjs
   Checks that a phone is never asked about its own save, and always about somebody else's. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'js', 'cloud.js'), src = fs.readFileSync(FILE, 'utf8').replace('LEAST = 15000', 'LEAST = 0');
globalThis.document = { hidden: false, addEventListener() { } }; let clock = 1, server = null, fail = null, n = 0, bad = 0;
const ok = (what, v) => { n++; if (!v) { bad++; console.log('FAILED: ' + what); } };
const snap = (v) => ({ exists: !!v, metadata: { fromCache: false }, data: () => v });
const db = { now: () => ++clock, doc: () => ({ get: async () => { if (fail === 'read') { fail = null; throw new Error('read lost'); } return snap(server); } }),
  tx: async (f) => { let set = null; await f({ get: async () => snap(server), set: (_, v) => { set = v; } }); if (fail === 'before') { fail = null; throw new Error('never arrived'); } if (set) server = set; if (fail === 'after') { fail = null; throw new Error('answer lost'); } } };
/* each phone has its own copy of the module and its own storage */
let made = 0; async function phone(text) {
  const box = {}, p = { text, asked: 0, answer: 'later', calm: true }, use = () => { globalThis.localStorage = { getItem: (k) => box[k] ?? null, setItem: (k, v) => { box[k] = v; } }; };
  const fresh = async () => import('data:text/javascript,' + encodeURIComponent(src + `\n/*${++made}*/`)), V = { read: () => p.text, load: (t) => { p.text = t; }, started: (t) => t !== 'new', about: (t) => t, calm: () => p.calm, ask: async () => { p.asked++; return p.answer; } };
  p.open = async () => { use(); clearTimeout(p.t); p.m = await fresh(); const r = await p.m.start(db, 'me', V); return r; }; p.save = async (t) => { use(); if (t) p.text = t; await p.m.push(true); }; p.tick = async (t) => { use(); p.text = t; await p.m.push(); }; return p;
}
const quiet = console.warn; console.warn = () => { };
let a = await phone('a1'); await a.open(); await a.save(); ok('first save arrives', server.json === 'a1'); await a.save('a2'); ok('and the next', server.json === 'a2' && !a.asked);
fail = 'after'; await a.save('a3'); await a.save('a4'); ok('the answer got lost: no question', server.json === 'a4' && !a.asked);
fail = 'read'; await a.save('a5'); await a.save('a6'); ok('the look afterwards got lost: no question', server.json === 'a6' && !a.asked);
fail = 'read'; await a.save('a7'); a.text = 'a8'; ok('closed right after saving, played on, opened again: no question', await a.open() === 'same' && !a.asked && a.text === 'a8'); await a.save(); ok('and it saves on', server.json === 'a8');
fail = 'before'; await a.save('a9'); ok('no internet: kept for later', server.json === 'a8'); await a.save('a10'); ok('and sent then', server.json === 'a10' && !a.asked);
let b = await phone('new'); ok('a new phone takes the online save', await b.open() === 'loaded' && b.text === 'a10' && !b.asked); await b.save('b1'); ok('and saves', server.json === 'b1');
a.calm = false; await a.tick('a11'); ok('the first phone played on too: not overwritten, not asked in a fight', server.json === 'b1' && !a.asked); a.calm = true; await a.tick('a11'); ok('asked after the fight', a.asked === 1 && server.json === 'b1');
a.answer = 'here'; await a.tick('a12'); ok('keeps this one', server.json === 'a12' && a.asked === 2); a.answer = 'later'; await a.save('a13'); ok('then no more questions', server.json === 'a13' && a.asked === 2);
b.answer = 'online'; await b.tick('b2'); ok('the other phone is asked and takes the online one', b.asked === 1 && b.text === 'a13');
await b.save('b3'); ok('an untouched phone just takes the newer save when it opens', await a.open() === 'loaded' && a.text === 'b3' && a.asked === 2);
await b.save('b4'); a.text = 'a14'; ok('both played on: asked when it opens', await a.open() === 'later' && a.asked === 3);
console.warn = quiet; console.log(bad ? `${bad} of ${n} failed` : `✓ Online saves: ${n} checks passed.`); process.exit(bad ? 1 : 0);
