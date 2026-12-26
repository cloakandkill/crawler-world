/* =====================================================================
   THE BAG'S BRAIN: tabs, sorting, stacks, favorites, garbage, selling and
   quick slots. No drawing here (that's js/ui/bag.js). Data: content/bag.js
   ===================================================================== */
import BAG from '../../content/bag.js'; import LOOT from '../../content/loot-boxes.js'; import ITEMS from '../../content/items.js'; import SPELLS from '../../content/spells.js';
import { S, save } from '../core/save.js'; import { emit } from '../core/events.js'; import * as ST from '../core/stats.js'; import * as LT from './loot.js'; import { addGold } from './gold.js'; import * as MG from './magic.js'; import { count as oddCount } from './oddments.js';
const TIERS = Object.keys(LOOT.tiers);
export const worn = (it) => Object.values(S.worn).includes(it.id);
/* ---------- what's in a tab ---------- */
const IN = { gear: (it) => !it.junk, new: (it) => it.isNew, loved: (it) => it.loved, junk: (it) => it.junk };
/* a thing this version of the game doesn't know stays in the save, and just isn't shown */
export const inTab = (show) => S.bag.filter((it) => ST.defOf(it) && (IN[show] || ((x) => !x.junk && LT.slotOf(x) === show))(it));
export const snackCount = () => Object.entries(S.snacks).reduce((n, [k, v]) => n + (ITEMS.snacks[k] ? v : 0), 0);
export const count = (show) => (show === 'snacks' ? snackCount() : show === 'odd' ? oddCount() : inTab(show).length);
export const tabs = () => BAG.tabs.map((t) => ({ ...t, n: count(t.show) })).filter((t) => t.n || !t.hideEmpty);
/* ---------- sorting. Each gives a number or a word for a thing, or null when it doesn't have that (those go last, whichever way round) ---------- */
const inSlots = () => Object.fromEntries(Object.entries(S.worn).map(([k, id]) => [k, id ? ST.byId(id) : null]));   // looked up once, not for every thing
const beats = (it, on) => { const w = on[LT.slotOf(it)]; return w === it ? null : Math.round((ST.worthOf(it) - ST.worthOf(w)) * 10) / 10; };
const TYPES = ['weapon', ...Object.keys(ITEMS.slots)];
const BY = {
  worth: (it) => ST.worthOf(it), upgrade: (it, c) => beats(it, c.on), newest: (it, c, i) => i, tier: (it) => TIERS.indexOf(it.tier), level: (it) => it.level || 1, value: (it) => ST.sellPrice(it),
  damage: (it) => (it.kind === 'weapon' ? ST.worthOf(it) : null), armor: (it) => (it.kind === 'weapon' ? null : ST.worthOf(it)), type: (it) => -TYPES.indexOf(LT.slotOf(it)), name: (it) => MG.nameOf(it), magic: (it) => MG.effectsOf(it).length || null,
  stat: (it, c) => ST.statsOf(it)[c.stat] || null,
};
export const BYS = Object.keys(BY), sortDef = (id) => BAG.sorts.find((x) => x.id === id) || BAG.sorts[0];
const keyFor = (sort, on = inSlots()) => { const [by, stat] = sortDef(sort).by.split(':'), f = BY[by] || BY.worth, c = { on, stat }; return (it, i) => f(it, c, i); };
/* the number a tile shows when you sort by something other than power or armor: 'Lv 7', '+3', '12 g' */
export function shows(sort) { const [by] = sortDef(sort).by.split(':'), key = keyFor(sort); return { level: (it) => 'Lv ' + key(it), value: (it) => key(it) + ' g', stat: (it) => '+' + (key(it) || 0), upgrade: (it) => { const v = key(it); return v == null ? 'Worn' : (v > 0 ? '+' : '') + v; } }[by] || (() => null); }
/* how a tab is sorted. Every tab remembers its own */
export function sortOf(tab) { const V = S.bagView, m = (V.sorts ||= {})[tab.id]; return { sort: sortDef(m?.sort || tab.sort).id, flip: !!m?.flip }; }
export function setSort(tab, sort, flip = false) { (S.bagView.sorts ||= {})[tab.id] = { sort, flip }; save(); }
/* the orders that mean something in this tab */
export function sortsFor(show) { const l = inTab(show), on = inSlots(); return BAG.sorts.filter((x) => { const k = keyFor(x.id, on); return l.some((it, i) => k(it, i) != null); }); }
/* ---------- filters: { on: ['better'], tiers: ['gold'], text: 'club' } ---------- */
const TEST = { better: (it, f, on) => beats(it, on) > 0, level: (it, f) => (it.level || 1) >= S.hero.level - f.within, stats: (it) => Object.keys(ST.statsOf(it)).length > 0, magic: (it) => MG.isMagic(it), unique: (it) => !!ST.defOf(it).unique, nocatch: (it) => !MG.catches(it).length }; export const TESTS = Object.keys(TEST);
const about = (it) => `${MG.nameOf(it)} ${MG.effectsOf(it).map((e) => e.name).join(' ')} ${MG.KINDS[MG.kindOf(it)]?.name || ''} ${MG.cursed(it) ? 'cursed' : ''} ${LOOT.tiers[it.tier].name} ${LT.slotOf(it)} ${Object.keys(ST.statsOf(it)).join(' ')} level ${it.level}`.toLowerCase();
export const noFilter = () => ({ on: [], tiers: [], text: '' }), filtered = (f) => f.on.length + f.tiers.length + (f.text.trim() ? 1 : 0);
export function passes(l, F = noFilter()) { const on = inSlots(), tests = BAG.filters.filter((x) => F.on.includes(x.id)), words = F.text.toLowerCase().split(/\s+/).filter(Boolean); return l.filter((it) => (!F.tiers.length || F.tiers.includes(it.tier)) && tests.every((f) => TEST[f.test]?.(it, f, on)) && (!words.length || words.every((w) => about(it).includes(w)))); }
/* the tiers you own in this tab: [['gold', 12], ...] */
export const tiersIn = (show) => { const n = {}; for (const it of inTab(show)) n[it.tier] = (n[it.tier] || 0) + 1; return TIERS.filter((t) => n[t]).map((t) => [t, n[t]]); };
/* things that are the same in every way sit on one tile: [{ it, n, ids }] */
export function piles(show, { sort = 'best', flip = false, filter } = {}) {
  const key = keyFor(sort), way = flip ? -1 : 1, name = sortDef(sort).by === 'name', all = inTab(show).map((it, i) => ({ it, k: key(it, i), w: ST.worthOf(it), i })), ok = new Set(passes(all.map((x) => x.it), filter)), on = new Set(Object.values(S.worn));
  const l = all.filter((x) => ok.has(x.it)).sort((a, b) => (a.k == null) - (b.k == null) || (a.k == null ? 0 : name ? way * a.k.localeCompare(b.k) : way * (b.k - a.k)) || b.w - a.w || b.i - a.i);
  const seen = new Map(), out = []; for (const { it } of l) { const k = on.has(it.id) || it.loved ? it.id : [it.item, it.tier, it.level, !!it.junk, !!it.isNew, MG.sameKey(it)].join('|'), p = seen.get(k); if (p) { p.n++; p.ids.push(it.id); } else { const q = { it, n: 1, ids: [it.id] }; seen.set(k, q); out.push(q); } } return out;
}
/* ---------- favorites and garbage. A favorite can't be sold, thrown out, traded or marked as garbage ---------- */
export function love(id, v) { const it = ST.byId(id); if (!it) return; if (v) { it.loved = true; delete it.junk; } else delete it.loved; save(); }
export function junk(ids, v) { for (const id of [].concat(ids)) { const it = ST.byId(id); if (!it || (v && (it.loved || worn(it)))) continue; if (v) { it.junk = true; it.isNew = false; } else delete it.junk; } save(); }
/* everything that's no better than what you wear in the same place: less power or armor, and no more stats in all */
export function worse() { const on = inSlots(), sum = (x) => Object.values(ST.statsOf(x)).reduce((a, b) => a + b, 0); return S.bag.filter((it) => { if (!ST.defOf(it) || it.junk || it.loved || MG.isMagic(it)) return false; const w = on[LT.slotOf(it)]; return !!w && w !== it && beats(it, on) <= 0 && sum(it) <= sum(w); }).map((it) => it.id); }
/* ---------- letting go of things: only what may go, and never what you're wearing ---------- */
const mayGo = (ids) => [].concat(ids).map(ST.byId).filter((it) => it && !it.loved && !worn(it));
export const price = (ids) => mayGo(ids).reduce((n, it) => n + ST.sellPrice(it), 0);
export function sell(ids) { const l = mayGo(ids), gold = price(ids); if (!l.length || !addGold(gold)) return 0; const gone = new Set(l.map((i) => i.id)); S.bag = S.bag.filter((i) => !gone.has(i.id)); save(true); emit('gear.sold', { gold, count: l.length, item: MG.nameOf(l[0]), tier: l[0].tier }); return gold; }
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
