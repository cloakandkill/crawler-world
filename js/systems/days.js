/* =====================================================================
   THE DAYS OF A FLOOR: which day it is, what it brings, the Crowd
   Requests, and what you'd leave behind.          guide: docs/DAYS.md
   Data: content/days.js. No pictures in here: the screen is js/ui/days.js,
   posters, rumbles and the end of a floor are in js/days.js.

     dayOf()     1, 2, 3 ... or null on a floor without days
     today()     today's card with everything filled in (also without days: all plain)
   ===================================================================== */
import DAYS from '../../content/days.js'; import FLOORS from '../../content/floors/index.js'; import SET from '../../content/settings.js'; import VIEW from '../../content/viewers.js'; import LOOT from '../../content/loot-boxes.js'; import MONSTERS from '../../content/monsters.js';
import { S, save } from '../core/save.js'; import { emit, on } from '../core/events.js'; import * as ST from '../core/stats.js'; import { giveBox } from './loot.js'; import { allFit, lerp } from '../util.js';
const PLAIN = { id: 'none' };
/* visiting somebody on another floor (js/systems/trip.js): no days, no requests, no timer. Your own floor waits as it was */
export const visiting = () => !!S.trip?.floor;
export const floorNow = () => { const d = FLOORS.find((f) => f.number === S.floor.number); return visiting() && d ? { ...d, timerDays: 0 } : d; }; const HOUR = 36e5, TIERS = Object.keys(LOOT.tiers);

/* ---------- which day ----------
   S.floor.playDays: the days that count, as dates: '2026-12-25', and '2026-12-25#2' after sleeping.
   Today is one more than those until it counts itself (a few minutes of play or a fight). */
const dateOf = (ms) => { const d = new Date(ms - DAYS.startsAtHour * HOUR); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const later = (a, b) => order(a) > order(b);
const order = (k) => { const [y, m, d, s = 1] = k.split(/[-#]/).map(Number); return (y * 372 + m * 31 + d) * 100 + s; };
export function keyNow(now = Date.now()) {
  const F = S.floor, last = F.playDays[F.playDays.length - 1]; if (F.key && now >= F.seen - HOUR && now - F.seen < DAYS.breakMinutes * 6e4) return F.key;
  let k = dateOf(now); if (S.slept?.on === k) k += '#' + (S.slept.n + 1); return last && order(k) <= order(last) ? last : k;   // a phone whose clock went back stays on the same day
}
const sharedDay = (d) => Math.floor((Date.now() - new Date(SET.sharedStart + 'T00:00:00').getTime()) / 864e5) % d.timerDays + 1;
/* goes one past the last day when the time is up. dayOf() never does */
export const rawDay = () => { const d = floorNow(); if (!d?.timerDays) return null; if (SET.timer === 'shared') return sharedDay(d); const n = S.floor.playDays.length; return S.floor.playDays.includes(keyNow()) ? n : n + 1; };
export const dayOf = () => { const n = rawDay(); return n && Math.min(n, floorNow().timerDays); };
export const lastDay = () => { const n = dayOf(); return !!n && n >= floorNow().timerDays; };
/* today counts from now on */
export function count() { const k = keyNow(); if (!floorNow()?.timerDays || SET.timer === 'shared' || S.floor.playDays.includes(k) || rawDay() > floorNow().timerDays) return; S.floor.playDays.push(k); save(); }
/* once a second while playing. Says 'over' when the days have run out */
export function dayTick(playing = true, now = Date.now()) {
  const d = floorNow(), F = S.floor; if (!d?.timerDays) return null; if (SET.timer === 'shared') { const n = sharedDay(d), was = F.lastDay; F.lastDay = n; if (was && n < was) return 'over'; tell(d, n); return null; }
  const k = keyNow(now); if (F.key !== k) { F.key = k; F.secs = 0; } F.seen = now; const n = rawDay(); if (n > d.timerDays) return 'over';
  if (playing && !F.playDays.includes(k) && (F.secs = (F.secs || 0) + 1) >= DAYS.countsAfterMinutes * 60) count(); tell(d, n); return null;
}
function tell(d, n) { if (S.floor.told === n) return; S.floor.told = n; save(); emit('day.started', { number: d.number, day: n, days: d.timerDays, left: d.timerDays - n, last: n >= d.timerDays, name: cardOf(d, n).name }); }
/* for testing (devmode): make it day n of this floor */
export function jumpTo(n) { const F = S.floor, k = keyNow(), at = order(k); F.playDays = Array.from({ length: Math.max(0, n - 1) }, (_, i) => dateOf(Date.now() - (n - 1 - i) * 24 * HOUR)).filter((x) => order(x) < at); F.key = null; F.told = 0; save(); }

/* ---------- the cards ---------- */
const MEMO = new Map(); const one = (n) => Math.round(n * 100) / 100;
export function cardOf(d, n) {
  const key = d.id + ':' + n; if (MEMO.has(key)) return MEMO.get(key); const list = DAYS.floors[d.id]; let c = list?.[n - 1];
  if (!c && d.timerDays) { const k = d.timerDays > 1 ? (n - 1) / (d.timerDays - 1) : 1; c = { name: `Day ${n}` }; for (const [w, [a, b]] of Object.entries(DAYS.climb)) c[w] = ['levels', 'danger'].includes(w) ? Math.round(lerp(a, b, k)) : one(lerp(a, b, k)); }
  const U = DAYS.usual, card = { ...U, name: '', ...c, day: n, days: d.timerDays || 0 }; MEMO.set(key, card); return card;
}
export const today = () => { const d = floorNow(), n = dayOf(); return d && n ? cardOf(d, n) : cardOf(PLAIN, 0); };
export const allDays = (d = floorNow()) => Array.from({ length: d?.timerDays || 0 }, (_, i) => cardOf(d, i + 1));
ST.XP_TIMES.push(() => today().xp); ST.FOE_TIMES.push(() => ({ power: today().hits, health: today().holds }));

/* ---------- what a day does to the floor ---------- */
/* the floor's list of monsters for today */
export function monstersNow(d = floorNow()) { const t = today(); if (!t.more && !t.guests) return d.monsters; return { ...Object.fromEntries(Object.entries(d.monsters).map(([k, w]) => [k, w * (t.more?.[k] || 1)])), ...t.guests }; }
/* the strongest an ordinary monster can be: the floor's own limit, higher if you arrived stronger than that, higher again on later days */
export const levelsNow = (d = floorNow()) => [d.levels[0], Math.max(d.levels[1], Math.min(S.floor.arrived || 0, d.levels[1] + DAYS.followsUpTo)) + today().levels];
export const fightsNow = (d = floorNow()) => { const t = today(), f = d.fights || {}; return t.quick === 1 && t.fakes === 1 ? d.fights : { ...f, speed: (f.speed || 1) * t.quick, fakes: (f.fakes ?? 1) * t.fakes }; };
/* a rule block with fromDay: 6 waits for Day 6 */
export const ruleOn = (r) => !r.fromDay || (dayOf() || 1) >= r.fromDay;
/* Loot Boxes: how often they drop (less from something you've outgrown) and how good they are. The normal odds are
   `dropped` in content/loot-boxes.js, floor by floor; a later day lifts a few of them one tier (boxLift in content/days.js) */
const lift = (box, tier, k, rnd) => { const up = TIERS[TIERS.indexOf(tier) + 1]; return LOOT.boxes[box].tiers[up] && rnd() < DAYS.boxLift * k ? up : tier; };
export const oddsOn = (n) => LOOT.dropped[Math.max(...Object.keys(LOOT.dropped).map(Number).filter((k) => k <= n))] || { silver: 0, gold: 0 };
export const dropTier = (rnd = Math.random) => { const { silver, gold } = oddsOn(S.floor.number), r = rnd(); return lift('adventurer', r < gold ? 'gold' : r < gold + silver ? 'silver' : 'bronze', today().better, rnd); };
/* others can make them rarer: DROP_TIMES.push(() => .5) (js/systems/pace.js does) */
export const DROP_TIMES = [];
export const dropChance = (level) => DROP_TIMES.reduce((n, f) => n * f(), (SET.fights.boxChance + today().drops) * ST.worthIt(level));
export const bossBox = ([box, tier], rnd = Math.random) => [box, lift(box, tier, today().bossBetter, rnd)];

/* ---------- Crowd Requests: one a day, open until you leave, each pays once ever ---------- */
const paid = (n = S.floor.number) => ((S.asked ||= {})[n] ||= []);
export const requests = () => allDays().filter((c) => c.request && c.day <= (dayOf() || 0)).map((c) => ({ ...c.request, day: c.day, need: c.request.count || 1, done: paid().includes(c.day), n: S.floor.asks?.[c.day] || 0 }));
export const openRequests = () => requests().filter((r) => !r.done);
export const doneToday = () => { const r = requests().find((q) => q.day === dayOf()); return !r || r.done; };
on('*', (f, name) => {
  if (f.easy || !floorNow()?.timerDays) return; if (['fight.won', 'fight.lost'].includes(name)) count();
  for (const r of openRequests()) { if (r.when !== name || !allFit(f, r.if)) continue; const A = (S.floor.asks ||= {}); A[r.day] = r.n + 1; if (A[r.day] < r.need) { save(); emit('request.step', { day: r.day, ask: r.text, n: A[r.day], need: r.need }); continue; } paid().push(r.day); save(true); emit('request.done', { day: r.day, ask: r.text, box: r.box?.[0], tier: r.box?.[1], left: openRequests().length }); if (r.box) giveBox(r.box, `${DAYS.words.request}: ${r.text}`); }
});
/* Patron Boxes come once per mark on each floor, also when you come back to it */
export const patronAt = (n) => (S.patrons ||= {})[n] || 0; export const patronGot = (k) => { S.patrons ||= {}; S.patrons[S.floor.number] = Math.max(patronAt(S.floor.number), k); };
if (S.floor.patron) patronGot(S.floor.patron);

/* ---------- sleeping until the next day ---------- */
export const canSleep = (now = Date.now()) => { const d = floorNow(), n = dayOf(); return !!d?.timerDays && SET.timer !== 'shared' && n < d.timerDays && !!cardOf(d, n).request && doneToday() && (S.slept?.on === dateOf(now) ? S.slept.n : 0) < DAYS.sleep.perRealDay; };
export function sleep(now = Date.now()) { if (!canSleep(now)) return false; count(); const on = dateOf(now); S.slept = { on, n: S.slept?.on === on ? S.slept.n + 1 : 1 }; S.floor.key = null; S.viewers.hype = 0; save(true); emit('day.slept', { day: dayOf() }); return true; }

/* ---------- what you'd leave behind ---------- */
export function leaving() {
  const d = floorNow(), n = dayOf(); if (!n) return null; const all = allDays(), ahead = all.slice(n), open = openRequests(), boxes = [...open.map((r) => r.box), ...ahead.filter((c) => c.request && !paid().includes(c.day)).map((c) => c.request.box)].filter(Boolean), tiers = {}; for (const [, t] of boxes) tiers[t] = (tiers[t] || 0) + 1;
  const bosses = (d.rules || []).filter((r) => r.fromDay).flatMap((r) => r.list.map((id) => ({ id, name: MONSTERS[id].name, day: r.fromDay, beaten: !!S.beatenKinds?.[id] }))).filter((b) => !b.beaten);
  return { day: n, days: d.timerDays, left: ahead.length, ahead, open, tiers: TIERS.filter((t) => tiers[t]).map((t) => [t, tiers[t]]), boxes: boxes.length, best: Math.max(1, ...ahead.map((c) => c.viewers)), now: all[n - 1].viewers, patrons: VIEW.patronBoxAt.slice(S.floor.patron), bosses };
}
