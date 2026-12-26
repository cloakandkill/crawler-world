/* =====================================================================
   IS EVERY ITEM WORTH FINDING?   Run:  node tools/balance_items.mjs   (Node 20+)
                                  guide: docs/LOOT-ODDS.md
   Plays every weapon and every piece of armour in thousands of pretend
   fights, all at the same level and tier, and prints how good each one is
   next to the others: 100 = as good as a plain Bronze kind of thing.
   A kind that only comes in better boxes should be a bit better itself:
   see `worth` below. Anything far off gets an arrow: change its `power` or
   `armour` in content/items.js.
     node tools/balance_items.mjs 4000    more fights, steadier numbers
   One of a kind pieces aren't here: their powers and catches matter more than
   their numbers, and tools/check.mjs fights with each (docs/MAGIC-GEAR.md).
   ===================================================================== */
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), get = (p) => import(pathToFileURL(path.join(ROOT, p)).href), C = async (n) => (await get('content/' + n + '.js')).default;
globalThis.localStorage = { getItem: () => null, setItem() { }, removeItem() { } }; globalThis.window = globalThis; globalThis.addEventListener ??= () => { }; globalThis.document = { addEventListener() { }, hidden: false };
const FIGHTS = +process.argv[2] || 1500, LEVEL = 10, FOES = ['goblin', 'scat_thug', 'kobold', 'danger_dingo'];
/* how good a kind should be for the lowest tier it comes in, at the same tier as everything else */
const worth = { bronze: 100, silver: 108, gold: 120, platinum: 132, legendary: 145, celestial: 160 }, ROOM = 13;
const [SET, ITEMS] = await Promise.all(['settings', 'items'].map(C)), { S } = await get('js/core/save.js'), ST = await get('js/core/stats.js'), { fight } = await get('js/fight.js');
const acts = { heroStrike: async (s, n, hit) => { for (let i = 0; i < n; i++) hit(i); }, cast: async (sp, hit) => { for (let i = 0; i < (sp.hits || 1); i++) hit(i); }, foeStrike: async (n, hit) => { for (let i = 0; i < n; i++) hit(i); } }, stage = new Proxy(acts, { get: (o, k) => o[k] || (async () => { }) });
/* somebody who uses the best move that's ready, and lands seven taps in ten */
const value = (m) => (m.hurts || 0) * (m.hits || 1) * (1 + (m.crit || 0)) + (m.stun || 0) * .7 + (m.guard || 0) * .4 + (m.heal || 0) * 2.5 - (m.cost || 0) * 2;
const hands = { choose: async (f) => ({ move: f.moves.filter((x) => !f.rest[x.id]).sort((a, b) => value(b) - value(a))[0] }), ring: async ({ kind, good }) => { const r = Math.random(); if (kind === 'dodge') return r < .35 ? 0 : r < .7 ? -good * .9 : null; return r < .25 ? SET.fights.perfect / 2 : r < .7 ? SET.fights.good * .8 : 1; } }, ui = new Proxy(hands, { get: (o, k) => o[k] || (async () => { }) });
const put = (id, tier) => { const kind = ITEMS.weapons[id] ? 'weapon' : 'armour', slot = kind === 'weapon' ? 'weapon' : ITEMS.armour[id].slot, it = { id: 'x' + id, kind, item: id, tier, level: LEVEL }; S.bag = S.bag.filter((b) => b.id !== S.worn[slot]).concat(it); S.worn[slot] = it.id; };
/* health lost and turns used against a few monsters. Lower is better */
async function play(n) { let lost = 0, turns = 0; for (let i = 0; i < n; i++) { ST.setHealth(ST.maxHealth()); ST.setStamina(ST.maxStamina()); ST.setMana(0); const r = await fight({ foe: FOES[i % FOES.length], level: LEVEL + 2, stage, ui }); lost += r.result === 'won' ? 1 - ST.health() / ST.maxHealth() : 1.3; turns += r.turns; } return { lost: lost / n, turns: turns / n }; }
S.hero.level = LEVEL; S.stats.won = 50; const base = () => { S.bag = []; for (const k of Object.keys(S.worn)) S.worn[k] = null; put('railing_spear', 'silver'); put('stop_plate', 'silver'); put('cone_helm', 'silver'); put('duvet_cape', 'silver'); put('oven_mitts', 'silver'); put('wellies', 'silver'); put('key_ring', 'silver'); };
const line = (name, tier, score, more) => { const want = worth[tier], off = score - want; console.log(`  ${name.padEnd(36)} ${tier.padEnd(9)} ${String(Math.round(score)).padStart(4)}  (should be about ${want})  ${more}${off > ROOM ? '   ↑ too good' : off < -ROOM ? '   ↓ too weak' : ''}`); return Math.abs(off) > ROOM; };
const mid = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)]; let bad = 0;
console.log(`Weapons, all Silver, level ${LEVEL} (${FIGHTS} fights each)`); { const W = Object.keys(ITEMS.weapons).filter((k) => !ITEMS.weapons[k].always && !ITEMS.weapons[k].unique), out = []; for (const id of W) { base(); put(id, 'silver'); const r = await play(FIGHTS); out.push({ id, r, v: 1 / (r.lost + .012 * r.turns) }); } const one = mid(out.filter((o) => !ITEMS.weapons[o.id].tier).map((o) => o.v)); for (const o of out.sort((a, b) => b.v - a.v)) bad += line(ITEMS.weapons[o.id].name, ITEMS.weapons[o.id].tier || 'bronze', o.v / one * 100, `power ${ITEMS.weapons[o.id].power}, ${o.r.turns.toFixed(1)} turns, ${Math.round(o.r.lost * 100)}% health lost`); }
/* armour: too small a difference to see in fights, so it's added up: armour, plus what its stats are worth */
const STAT = 1; for (const [slot, name] of Object.entries(ITEMS.slots)) { const A = Object.entries(ITEMS.armour).filter(([, d]) => d.slot === slot && !d.unique), v = (d) => d.armour + STAT * Object.values(d.stats || {}).reduce((a, b) => a + b, 0), one = mid(A.filter(([, d]) => !d.tier).map(([, d]) => v(d))) || 1; console.log(`\n${name}`); for (const [, d] of A.sort((a, b) => v(b[1]) - v(a[1]))) bad += line(d.name, d.tier || 'bronze', v(d) / one * 100, `armour ${d.armour}${d.stats ? ', ' + Object.entries(d.stats).map(([k, n]) => `${k} ${n}`).join(', ') : ''}`); }
console.log(bad ? `\n${bad} to look at.` : '\nAll within reach of where they should be.'); process.exit(0);
