/* =====================================================================
   THE BAG'S BRAIN: tabs, sorting, stacks, favorites, garbage, selling and
   quick slots. No drawing here (that's js/ui/bag.js). Data: content/bag.js
   ===================================================================== */
import BAG from '../../content/bag.js'; import LOOT from '../../content/loot-boxes.js'; import ITEMS from '../../content/items.js'; import SPELLS from '../../content/spells.js';
import { S, save } from '../core/save.js'; import { emit } from '../core/events.js'; import * as ST from '../core/stats.js'; import * as LT from './loot.js'; import { addGold } from './gold.js';
const TIERS = Object.keys(LOOT.tiers);
export const worn = (it) => Object.values(S.worn).includes(it.id);
/* ---------- what's in a tab ---------- */
const IN = { gear: (it) => !it.junk, new: (it) => it.isNew, loved: (it) => it.loved, junk: (it) => it.junk };
/* a thing this version of the game doesn't know stays in the save, and just isn't shown */
export const inTab = (show) => S.bag.filter((it) => ST.defOf(it) && (IN[show] || ((x) => !x.junk && LT.slotOf(x) === show))(it));
export const snackCount = () => Object.entries(S.snacks).reduce((n, [k, v]) => n + (ITEMS.snacks[k] ? v : 0), 0);
export const count = (show) => (show === 'snacks' ? snackCount() : inTab(show).length);
export const tabs = () => BAG.tabs.map((t) => ({ ...t, n: count(t.show) })).filter((t) => t.n || !t.hideEmpty);
const SORT = {
  best: (a, b) => ST.worthOf(b) - ST.worthOf(a), tier: (a, b) => TIERS.indexOf(b.tier) - TIERS.indexOf(a.tier) || ST.worthOf(b) - ST.worthOf(a), level: (a, b) => b.level - a.level || ST.worthOf(b) - ST.worthOf(a),
  name: (a, b) => ST.defOf(a).name.localeCompare(ST.defOf(b).name) || ST.worthOf(b) - ST.worthOf(a), new: () => 0,
};
/* things that are the same in every way sit on one tile: [{ it, n, ids }]. `better`: only what beats what you're wearing */
export function piles(show, { sort = 'best', better = false } = {}) {
  let l = inTab(show).reverse(); if (better) l = l.filter((it) => !worn(it) && LT.gain(it) > 0); l.sort(SORT[sort] || SORT.best); const seen = new Map(), out = [];
  for (const it of l) { const k = worn(it) || it.loved ? it.id : [it.item, it.tier, it.level, !!it.junk, !!it.isNew].join('|'); if (seen.has(k)) { const p = seen.get(k); p.n++; p.ids.push(it.id); } else { const p = { it, n: 1, ids: [it.id] }; seen.set(k, p); out.push(p); } } return out;
}
/* ---------- favorites and garbage. A favorite can't be sold, thrown out, traded or marked as garbage ---------- */
export function love(id, v) { const it = ST.byId(id); if (!it) return; if (v) { it.loved = true; delete it.junk; } else delete it.loved; save(); }
export function junk(ids, v) { for (const id of [].concat(ids)) { const it = ST.byId(id); if (!it || (v && (it.loved || worn(it)))) continue; if (v) { it.junk = true; it.isNew = false; } else delete it.junk; } save(); }
/* everything that's no better than what you wear in the same place: less power or armor, and no more stats in all */
export const worse = () => S.bag.filter((it) => { if (!ST.defOf(it) || it.junk || it.loved || worn(it)) return false; const w = ST.byId(S.worn[LT.slotOf(it)]); if (!w || LT.gain(it) > 0) return false; const sum = (x) => Object.values(ST.statsOf(x)).reduce((a, b) => a + b, 0); return sum(it) <= sum(w); }).map((it) => it.id);
/* ---------- letting go of things: only what may go, and never what you're wearing ---------- */
const mayGo = (ids) => [].concat(ids).map(ST.byId).filter((it) => it && !it.loved && !worn(it));
export const price = (ids) => mayGo(ids).reduce((n, it) => n + ST.sellPrice(it), 0);
export function sell(ids) { const l = mayGo(ids), gold = price(ids); if (!l.length || !addGold(gold)) return 0; const gone = new Set(l.map((i) => i.id)); S.bag = S.bag.filter((i) => !gone.has(i.id)); save(true); emit('gear.sold', { gold, count: l.length, item: ST.defOf(l[0]).name, tier: l[0].tier }); return gold; }
export function tossAll(ids) { const l = mayGo(ids); if (!l.length) return 0; if (l.length === 1) { LT.toss(l[0].id); return 1; } const gone = new Set(l.map((i) => i.id)); S.bag = S.bag.filter((i) => !gone.has(i.id)); save(true); emit('gear.tossed', { item: ST.defOf(l[0]).name, tier: l[0].tier, count: l.length }); return l.length; }
/* ---------- quick slots for a fight: 'snack:flat_cola' or 'spell:heal' ----------
   S.quick is null until somebody changes one; until then they fill themselves: spells first, then the food you have */
const real = (k) => { const [kind, id] = String(k || '').split(':'); return kind === 'spell' ? ST.knownSpells().includes(id) : kind === 'snack' && !!ITEMS.snacks[id]; };
export function auto() { const food = Object.keys(ITEMS.snacks).filter((k) => S.snacks[k] > 0).sort((a, b) => (ITEMS.snacks[b].heals || 0) - (ITEMS.snacks[a].heals || 0)).map((k) => 'snack:' + k), sp = ST.knownSpells().reverse().map((k) => 'spell:' + k).slice(0, food.length ? BAG.quick - Math.min(2, food.length) : BAG.quick), l = [...sp, ...food].slice(0, BAG.quick); return Array.from({ length: BAG.quick }, (_, i) => l[i] || null); }
export const quick = () => (S.quick ? Array.from({ length: BAG.quick }, (_, i) => (real(S.quick[i]) ? S.quick[i] : null)) : auto());
export function setQuick(i, key) { const q = quick(), at = q.indexOf(key); if (key && at >= 0) q[at] = q[i]; q[i] = key; S.quick = q; save(); }
export const quickAuto = () => { S.quick = null; save(); };
/* everything that could go in one */
export const quickChoices = () => [...ST.knownSpells().map((k) => 'spell:' + k), ...Object.keys(ITEMS.snacks).filter((k) => S.snacks[k] > 0).map((k) => 'snack:' + k)];
export const quickInfo = (key) => { const [kind, id] = key.split(':'), d = kind === 'spell' ? SPELLS[id] : ITEMS.snacks[id]; return { kind, id, d, name: d.name, icon: d.icon, about: d.about, colour: kind === 'spell' ? `var(--ink-${d.colour})` : d.colour, n: kind === 'spell' ? d.cost : S.snacks[id] || 0 }; };
