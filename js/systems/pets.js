/* =====================================================================
   PETS: finding one, winning it over, levels, hearts, food and collars.
   guide: docs/PETS.md · every number and word: content/pets.js
   What it looks like: js/view/petview.js · screens: js/ui/pets.js · in a
   fight: js/fight.js gets `pet` from forFight() and hands it back to over().
   What a pet gives you goes through the same doors as skills and classes
   (GIVERS in gifts.js, MORE in core/stats.js).
   In the save: S.ext.pets = { list: [pet], out: id, keys: [{ floor, order }],
     given: { 2: 1 }, things: { pet_biscuit: 2 }, collars: ['string'] }
   a pet: { id, kind, name, tame, trust, level, xp, bond, hp, downAt, collar,
     meals, mealAt, broughtAt }     hp is a share, 0 to 1
   ===================================================================== */
import D from '../../content/pets.js'; import SET from '../../content/settings.js'; import { S, save, extra } from '../core/save.js'; import * as ST from '../core/stats.js'; import { emit, on } from '../core/events.js'; import { GIVERS } from './gifts.js'; import { gold, addGold } from './gold.js'; import { clamp, lerp } from '../util.js';
export const KINDS = D.kinds, IDS = Object.keys(KINDS), THINGS = D.things;
const MIN = 6e4, HOUR = 36e5;
export const mine = () => { const m = extra('pets', {}); m.list ||= []; m.keys ||= []; m.given ||= {}; m.things ||= {}; m.collars ||= ['string']; return m; };
export const kindOf = (p) => KINDS[p.kind], byId = (id) => mine().list.find((p) => p.id === id) || null;
/* the one that's walking with you, wild or not */
export const current = () => { const p = byId(mine().out); return p && kindOf(p) ? p : null; };
export const grown = (p) => p.level >= D.levels.grown;
export const down = (p) => !(p.hp > 0);
/* yours, awake and out: only then does it do anything */
export const helping = () => { const p = current(); return p && p.tame && !down(p) ? p : null; };
const NEWS = []; export const news = () => NEWS.splice(0); const tell = (what, p, more = {}) => NEWS.push({ what, id: p?.id, name: p?.name, ...more });

/* ---------- cage keys ---------- */
const shuffle = (l, rnd) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const missing = () => IDS.filter((k) => !mine().list.some((p) => p.kind === k));
export function giveKey(floor, { again = false, rnd = Math.random } = {}) {
  const m = mine(); if (floor < D.cages.fromFloor || (m.given[floor] && !again) || m.keys.length >= missing().length) return false;
  m.given[floor] = 1; m.keys.push({ floor, order: shuffle(IDS, rnd) }); save(); tell('key'); emit('pet.key', { keys: m.keys.length }); return true;
}
/* what's behind the doors for the first key. It never shows one you already have */
export const cages = (key = mine().keys[0]) => { if (!key) return []; const free = missing(); return [...key.order.filter((k) => free.includes(k)), ...free.filter((k) => !key.order.includes(k))].slice(0, D.cages.doors); };
export function openCage(kind) {
  const m = mine(); if (!m.keys.length || !cages().includes(kind)) return null; const K = KINDS[kind], p = { id: 'p' + (Math.max(0, ...m.list.map((x) => +x.id.slice(1) || 0)) + 1), kind, name: K.short, tame: false, trust: 0, level: 1, xp: 0, bond: 0, hp: 1, collar: 'string', meals: 0, mealAt: Date.now() };
  m.keys.shift(); m.list.push(p); m.out = p.id; m.things.pet_biscuit = (m.things.pet_biscuit || 0) + D.cages.biscuits; save(true); emit('pet.found', { pet: kind, name: p.name, pets: m.list.length }); return p;
}
on('boss.beaten', (f) => giveKey(S.floor.number));
/* somebody who beat a boss there before there were pets: bossesOn(n) gives the ids of a floor's bosses */
export function catchUp(bossesOn) { for (let n = D.cages.fromFloor; n <= S.floor.number; n++) if (!mine().given[n] && (S.beaten?.[n] || bossesOn(n).some((id) => S.beatenKinds?.[id]))) giveKey(n); }

/* ---------- winning it over ---------- */
export function trust(p, n) {
  if (p.tame || !(n > 0)) return; p.trust = Math.min(D.winning.trust, p.trust + n);
  if (p.trust >= D.winning.trust) { p.tame = true; p.hp = 1; p.broughtAt = Date.now(); tell('won', p); emit('pet.won', { pet: p.kind, name: p.name, pets: mine().list.filter((x) => x.tame).length }); } save();
}

/* ---------- levels. The same XP for each level as yours, and never ahead of you ---------- */
export const need = (level) => ST.xpNeeded(level);
export const progress = (p) => (p.level >= S.hero.level ? 1 : clamp(p.xp / need(p.level), 0, 1));
export const atTop = (p) => p.level >= S.hero.level;
const times = (p, what) => 1 + (THINGS[p.collar]?.gives?.[what] || 0);
export function gain(p, xp, plain = false) {
  if (!p.tame || !(xp > 0)) return; const was = p.level, share = plain ? 1 : 1 + D.levels.catchUp * Math.max(0, S.hero.level - p.level); p.xp += xp * share * times(p, 'xp');
  while (p.level < S.hero.level && p.xp >= need(p.level)) { p.xp -= need(p.level); p.level++; } if (atTop(p)) p.xp = Math.min(p.xp, need(p.level) - 1); p.xp = Math.round(p.xp * 100) / 100;
  if (p.level > was) { const g = was < D.levels.grown && grown(p); tell(g ? 'grown' : 'up', p, { level: p.level }); emit('pet.level', { pet: p.kind, name: p.name, to: p.level }); if (g) emit('pet.grown', { pet: p.kind, name: p.name, power: kindOf(p).power2.name }); } save();
}
/* how big it is, next to a grown one of its kind */
export const sizeOf = (p) => { const Z = D.levels.size, k = clamp((p.level - 1) / (D.levels.grown - 1), 0, 1); return kindOf(p).size * lerp(Z.young, Z.grown, k); };

/* ---------- hearts ---------- */
export const hearts = (p) => D.bond.hearts.filter((n) => p.bond >= n).length;
export function like(p, n) { if (!p.tame || !(n > 0)) return; const was = hearts(p); p.bond = Math.min(D.bond.hearts.at(-1), Math.round((p.bond + n) * 100) / 100); const now = hearts(p); if (now > was) { tell('heart', p, { n: now }); emit('pet.heart', { pet: p.kind, name: p.name, hearts: now }); } save(); }

/* ---------- food ---------- */
const eaten = (p, now = Date.now()) => Math.max(0, (p.meals || 0) - Math.floor(Math.max(0, now - (p.mealAt || 0)) / (D.bond.hungryAfterHours * HOUR)));
export const room = (p) => D.bond.meals - eaten(p);
/* minutes until it's hungry again */
export const hungryIn = (p, now = Date.now()) => Math.max(1, Math.ceil((D.bond.hungryAfterHours * HOUR - (now - p.mealAt) % (D.bond.hungryAfterHours * HOUR)) / MIN));
/* everything you have that it would eat: [{ id, n, name, thing, loves }] */
export const larder = (p, names) => [...Object.keys(THINGS).filter((t) => THINGS[t].slot === 'food' && mine().things[t] > 0).map((id) => ({ id, thing: true, n: mine().things[id], name: THINGS[id].name, loves: true })),
  ...Object.keys(S.snacks || {}).filter((id) => S.snacks[id] > 0 && names[id]).map((id) => ({ id, n: S.snacks[id], name: names[id].name, loves: kindOf(p).likes.includes(id) })).sort((a, b) => b.loves - a.loves)];
export function feed(p, f) {
  const B = D.bond, W = D.winning; if (room(p) <= 0) return { ok: false, why: 'full' }; const from = f.thing ? mine().things : S.snacks; if (!(from[f.id] > 0)) return { ok: false, why: 'none' }; from[f.id]--;
  const n = eaten(p), now = Date.now(); if (!n) p.mealAt = now; else if (n < p.meals) p.mealAt += (p.meals - n) * B.hungryAfterHours * HOUR; p.meals = n + 1; const as = f.thing ? 'biscuit' : f.loves ? 'favourite' : 'snack';
  if (p.tame) { like(p, B[as]); if (THINGS[f.id]?.xp) gain(p, THINGS[f.id].xp, true); } else trust(p, W[as]); save(); emit('pet.fed', { pet: p.kind, name: p.name, food: f.id, loves: as !== 'snack' }); return { ok: true, as };
}

/* ---------- things from the counter ---------- */
export const owns = (id) => (THINGS[id].slot === 'collar' ? mine().collars.includes(id) : (mine().things[id] || 0));
export function buy(id) {
  const t = THINGS[id], m = mine(), price = ST.buyPrice(t.price); if (t.slot === 'collar' && m.collars.includes(id)) return { ok: false, why: 'have' }; if (gold() < price) return { ok: false, why: 'broke', short: price - gold() };
  addGold(-price); if (t.slot === 'collar') { m.collars.push(id); const p = current(); if (p?.tame) wear(p, id); } else m.things[id] = (m.things[id] || 0) + 1; save(true); emit('pet.bought', { thing: id }); return { ok: true };
}
/* one collar, one neck */
export function wear(p, id) { const m = mine(); if (!m.collars.includes(id)) return false; if (id !== 'string') for (const q of m.list) if (q !== p && q.collar === id) q.collar = 'string'; p.collar = id; save(); return true; }
export function balm(p) { const m = mine(); if (!down(p) || !(m.things.critter_balm > 0)) return false; m.things.critter_balm--; wake(p, 1); return true; }
export function rename(p, text) { const n = String(text || '').replace(/[<>\n\r\t]/g, '').trim().slice(0, 16); if (n) { p.name = n; save(); } return p.name; }

/* ---------- in and out of the carrier ---------- */
export function take(id) { const m = mine(); m.out = m.out === id ? null : byId(id) ? id : null; save(); emit('pet.out', { out: !!m.out }); }

/* ---------- knocked out, and back ---------- */
export function wake(p, hp) { p.hp = hp; delete p.downAt; tell('back', p); save(); }
export const backIn = (p, now = Date.now()) => Math.max(1, Math.ceil((D.fights.backAfterMinutes * MIN - (now - (p.downAt || now))) / MIN));
on('room.rested', () => { for (const p of mine().list) { if (down(p)) wake(p, 1); p.hp = 1; } save(); });

/* ---------- what it gives you ---------- */
const OWN = ['bite', 'heals', 'saves', 'brings'];
export const powers = (p) => [kindOf(p).power1, ...(grown(p) ? [kindOf(p).power2] : [])];
/* its own four words, both powers put together */
export const own = (p) => { const out = {}; for (const w of powers(p)) for (const k of OWN) if (w.does?.[k] != null) out[k] = typeof w.does[k] === 'object' ? { ...out[k], ...w.does[k] } : w.does[k]; return out; };
const forYou = (w) => Object.fromEntries(Object.entries(w.does || {}).filter(([k]) => !OWN.includes(k)));
GIVERS.push({ key: () => { const p = helping(); return p ? `${p.kind}${grown(p)}` : ''; }, does: () => { const p = helping(); return p ? powers(p).map(forYou) : []; } });
ST.MORE.push((e) => { const p = helping(); return p ? powers(p).reduce((n, w) => n + (w.effects?.[e] || 0), 0) : 0; });

/* ---------- numbers ---------- */
const H = SET.hero, heart = (p, k) => 1 + D.bond.each[k] * hearts(p);
export const maxHealth = (p) => Math.round((H.health[0] + H.health[1] * (p.level - 1)) * kindOf(p).health * heart(p, 'health') * times(p, 'health'));
export const power = (p) => (H.power[0] + H.power[1] * (p.level - 1)) * kindOf(p).power * heart(p, 'power') * times(p, 'power');

/* ---------- a fight ---------- */
/* what js/fight.js needs. null: nobody's helping */
export function forFight(p = helping()) { if (!p) return null; const max = maxHealth(p), o = own(p); return { id: p.id, name: p.name, level: p.level, max, hp: Math.max(1, Math.round(max * p.hp)), power: power(p), wildness: D.fights.wildness, shrugs: D.fights.armour, takes: kindOf(p).takes, bite: o.bite || {}, heals: o.heals || null, saves: o.saves || 0, words: D.words }; }
/* and afterwards. f = what forFight gave, xp = what the fight was worth */
export function over(result, f, { xp = 0, easy = false } = {}) {
  if (easy) return; const p = current(); if (!p) return; if (f) { const b = byId(f.id); if (b) { b.hp = clamp(f.hp / f.max, 0, 1); if (!(b.hp > 0)) { b.hp = 0; b.downAt = Date.now(); tell('out', b); emit('pet.down', { pet: b.kind, name: b.name }); } } }
  if (result === 'won') { if (!p.tame) trust(p, D.winning.fight); else { gain(p, xp * D.levels.share * (down(p) ? .5 : 1)); like(p, D.bond.win); } } save();
}

/* ---------- once a second: walking together, getting better, parcels ---------- */
let last = null; const plus = { xp: 0, bond: 0 };
export function second({ mode, tooFast, fighting, calm, foods = {} }, now = Date.now()) {
  const m = mine(), walked = S.stats.metres || 0, d = last == null ? 0 : walked - last; last = walked; const p = current();
  for (const q of m.list) if (q.tame && down(q)) { q.downAt ||= now; if (now - q.downAt > D.fights.backAfterMinutes * MIN) wake(q, .5); }
  if (!p || !p.tame) return; if (!fighting && !down(p) && p.hp < 1) p.hp = Math.min(1, p.hp + D.fights.healsPerMinute / 60);
  if (d > 0 && d < 200 && !tooFast && !down(p)) { plus.xp += d / 100 * (D.levels.per100Metres[mode] || 0); plus.bond += d / 100 * (D.bond.per100Metres[mode] || 0); if (plus.xp >= 1) { gain(p, plus.xp); plus.xp = 0; } if (plus.bond >= .5) { like(p, plus.bond); plus.bond = 0; } }
  const b = own(p).brings; if (b && calm && !down(p)) { p.broughtAt ||= now; if (now - p.broughtAt >= b.every * HOUR) { const l = b.list.filter((x) => foods[x]), id = l[Math.floor(Math.random() * l.length)]; p.broughtAt = now; if (id) { S.snacks[id] = (S.snacks[id] || 0) + 1; tell('brought', p, { food: foods[id].name }); emit('pet.brought', { pet: p.kind, name: p.name, food: id }); save(); } } }
}

/* ---------- in words ---------- */
export const say = (t, v = {}) => String(t).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
export const duration = (min) => (min >= 90 ? `${Math.round(min / 60)} hours` : min > 50 ? 'an hour' : min === 1 ? 'a minute' : `${min} minutes`);
