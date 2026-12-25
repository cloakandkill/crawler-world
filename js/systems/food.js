/* =====================================================================
   FOOD AND DRINK: what a keeper sells today, what it costs you, and buying
   it. No pictures here.      Data: content/food.js · guide: docs/ADD-FOOD.md

   Food lives where snacks always have: S.snacks = { id: how many }, and
   every dish is added to ITEMS.snacks when the game loads, so the bag and
   the fight know it too. Health, stamina, mana and boosts are given by
   js/core/stats.js (ST.eat), never here.
   ===================================================================== */
import { RULES, ITEMS as FOOD, EVERYWHERE, MENUS, PLAIN_LINES } from '../../content/food.js';
import ITEMS from '../../content/items.js';
import { S, save } from '../core/save.js';
import * as ST from '../core/stats.js';
import { on, emit } from '../core/events.js';
import { gold, addGold } from './gold.js';
import { clamp, hash32, pick } from '../util.js';

/* ---------- every dish is also a snack ---------- */
const NEVER = { bronze: 0, silver: 0, gold: 0 };      // not in Loot Boxes, unless content/items.js says so
for (const [id, d] of Object.entries(FOOD)) {
  const known = ITEMS.snacks[id]; if (!known && !d.name) continue;
  ITEMS.snacks[id] = { heals: 0, icon: d.kind === 'drink' ? 'can' : 'biscuit', colour: d.look.main, verb: d.kind === 'drink' ? 'Drink' : 'Eat', chance: NEVER, shop: !known, ...d, ...known };
}
export const dish = (id) => ITEMS.snacks[id] || null;
export const owned = (id) => S.snacks[id] || 0;

/* ---------- which menu ---------- */
/* stamina, mana and boosts need js/core/stats.js to know them. Until it does, whatever is mostly that stays off the menu */
const allBars = () => typeof ST.eat === 'function';
const works = (id) => { const d = dish(id); return !!d && (allBars() || (d.heals > 0 && d.heals >= (d.stamina || 0) && !d.boost && !d.mana)); };
/* a day is a day on your phone's calendar, so the special changes at midnight wherever you are, and is the same for everybody on that date */
export const dayNumber = (d = new Date()) => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
export function special(room, day = dayNumber()) { const l = (MENUS[room]?.specials || []).filter(works); return l.length ? l[(day + hash32(room) % 97) % l.length] : null; }
/* [today's special, then what's always there] without repeats */
export function menu(room, day) { const s = special(room, day); return { title: MENUS[room]?.title || 'Something to eat', special: s, list: [...new Set([...(MENUS[room]?.sells || []), ...EVERYWHERE])].filter((id) => works(id) && id !== s) }; }

/* what stands on the counter in the room, for js/view/stall.js */
export function onCounter(room) { const m = menu(room), ids = [m.special, ...m.list].filter(Boolean); return { spots: MENUS[room]?.counter || [], ids, shows: ids }; }

/* ---------- prices ---------- */
export function price(room, id, { floor = S.floor.number, full = false } = {}) {
  const down = !full && id === special(room) ? 1 - RULES.specialOff : 1, n = dish(id).price * (1 + RULES.perFloor * Math.max(0, floor - 1)) * down;
  return Math.max(1, Math.round(ST.buyPrice ? ST.buyPrice(Math.round(n)) : n));
}

/* ---------- how many of today's special are left for you ---------- */
const today = () => { const d = dayNumber(); if (S.shop?.day !== d) S.shop = { ...S.shop, day: d, sold: {} }; return S.shop.sold; };
export const left = (room, id) => (id === special(room) ? Math.max(0, RULES.specialsADay - (today()[room + ':' + id] || 0)) : Infinity);

/* ---------- would it do you any good right now ---------- */
export function useful(id) {
  const d = dish(id); if (!d) return false; if (d.heals && ST.health() < ST.maxHealth()) return true; if (!allBars()) return false;
  return !!(d.boost || (d.stamina && ST.stamina() < ST.maxStamina()) || (d.mana && ST.mana() < ST.maxMana()));
}
/* what it gives, in plain words: [['health', '+30% health'], ...] */
export function effects(id) {
  const d = dish(id), pc = (v) => (v >= 1 ? 'Full' : '+' + Math.round(v * 100) + '%'), out = [];
  if (d.heals) out.push(['health', pc(d.heals) + ' health']); if (!allBars()) return out;
  if (d.stamina) out.push(['stamina', pc(d.stamina) + ' stamina']); if (d.mana) out.push(['mana', pc(d.mana) + ' mana']);
  if (d.boost) for (const [k, n] of Object.entries(d.boost.stats)) out.push(['boost', `${n > 0 ? '+' : ''}${n} ${k[0].toUpperCase() + k.slice(1)}, ${d.boost.minutes} min`]);
  return out;
}

/* ---------- buying ----------
   One go: the gold leaves and the food arrives before anything is saved, so closing the game in the
   middle can't take one without the other, and an online copy always holds both.
   Gives back { ok: true, cost, n, got } or { ok: false, why, short }.
   why: 'broke' (short = how much gold is missing), 'full', 'gone', 'carry' (you have enough of them), 'here' (can't be taken away) */
export function buy(room, id, { n = 1, here = false } = {}) {
  const d = dish(id), M = menu(room), no = (why, more) => ({ ok: false, why, ...more });
  if (!d || (id !== M.special && !M.list.includes(id))) return no('gone');
  n = here ? 1 : clamp(Math.floor(n) || 1, 1, RULES.tapMost);
  if (left(room, id) < n) return no('gone'); if (here && !useful(id)) return no('full'); if (!here && d.hereOnly) return no('here'); if (!here && owned(id) + n > RULES.carryMost) return no('carry');
  const cost = price(room, id) * n; if (!Number.isFinite(cost) || cost < 1) return no('gone');
  if (gold() < cost || !addGold(-cost)) return no('broke', { short: cost - gold() });
  S.snacks[id] = owned(id) + n; const sold = today(), k = room + ':' + id; if (id === M.special) sold[k] = (sold[k] || 0) + n; S.shop.bought = (S.shop.bought || 0) + n;
  const got = here ? eat(id) : null; save(true); emit('food.bought', { item: d.name, id, n, gold: cost, room, here, special: id === M.special }); return { ok: true, cost, n, got };
}
/* eat one from the bag: gives back what it did, { health, stamina, mana } */
export function eat(id) {
  if (ST.eat) return ST.eat(id); const d = dish(id); if (!d || !owned(id)) return null;
  const was = ST.health(); S.snacks[id]--; ST.setHealth(was + ST.maxHealth() * d.heals); save(); emit('snack.eaten', { snack: id }); return { health: Math.round(ST.health() - was), stamina: 0, mana: 0 };
}

/* ---------- one food boost at a time: the new one takes the old one's place ---------- */
on('boost.started', ({ id }) => {
  const l = S.hero.boosts; if (!Array.isArray(l) || !dish(id)?.boost) return; const keep = l.filter((b) => b.id === id || !dish(b.id)?.boost);
  if (keep.length < l.length) { S.hero.boosts = keep; ST.setHealth(ST.health()); save(); }
});
/* the one that's running, with the minutes left, or null */
export function boostNow() { const b = (ST.boosts ? ST.boosts() : []).find((x) => dish(x.id)?.boost); return b ? { ...b, left: Math.max(1, Math.ceil((b.until - Date.now()) / 6e4)) } : null; }

/* ---------- what the keeper says ---------- */
const last = {};
export function line(room, kind) { const l = MENUS[room]?.lines?.[kind] || PLAIN_LINES[kind] || [''], from = l.length > 1 ? l.filter((x) => x !== last[room]) : l; return (last[room] = pick(from)); }
