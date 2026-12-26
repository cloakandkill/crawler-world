/* =====================================================================
   MAGIC ON GEAR: what a thing's effects are, how they're rolled, named and
   told in words, curses, and the marks that follow you. No drawing here.
   Data: content/effects.js, uniques.js, rolls.js. Guide: docs/MAGIC-GEAR.md

   An item from a box keeps its roll in `fx`, a list of short words:
     { id, kind: 'armour', item: 'wellies', tier: 'gold', level: 6, fx: ['spite:1.2', 'squeaky'], pick: 'runner' }
   'spite:1.2' = the effect `spite` at 1.2 times its number. `pick` = the line
   of rolls.js it was chosen for you by. `lifted` = a keeper took the curse off.
   ===================================================================== */
import EFFECTS, { MARKS, RULES } from '../../content/effects.js'; import ROLLS from '../../content/rolls.js'; import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import SPECIES from '../../content/species.js'; import CLASSES from '../../content/classes.js';
import { S, save } from '../core/save.js'; import { emit, on } from '../core/events.js'; import * as ST from '../core/stats.js'; import { clamp, allFit, fits } from '../util.js';
const defOf = (it) => it && (ITEMS.weapons[it.item] || ITEMS.armour[it.item]), TIERS = Object.keys(LOOT.tiers);
export { EFFECTS, MARKS, RULES };

/* ---------- reading ---------- */
export const parse = (w) => { const [id, k] = String(w).split(':'), e = EFFECTS[id]; return e ? { id, k: k ? clamp(+k || 1, .3, ROLLS.most) : 1, ...e } : null; };
/* everything a thing does: its own effects, then what was rolled on it. An effect this version doesn't know is skipped */
export const effectsOf = (it) => (it ? [...(defOf(it)?.effects || []), ...(it.fx || [])].map(parse).filter(Boolean) : []);
export const isMagic = (it) => effectsOf(it).length > 0, catches = (it) => effectsOf(it).filter((e) => e.catch), powers = (it) => effectsOf(it).filter((e) => !e.catch);
export const cursed = (it) => !!(defOf(it)?.cursed && !it.lifted);
/* which of the four kinds of magic gear it is: 'books' and 'ours' (uniques.js), 'you' (chosen for you), 'rolled', or null */
export const kindOf = (it) => { const d = defOf(it); return d?.unique ? d.from : it?.pick != null ? 'you' : isMagic(it) ? 'rolled' : null; };
export const KINDS = { books: { name: 'Unique', about: 'There’s only one of these.', icon: 'crown', ink: 'amber' }, ours: { name: 'Signature piece', about: 'Made for one way of fighting.', icon: 'star', ink: 'cyan' }, you: { name: 'Picked for you', about: '', icon: 'heart', ink: 'pink' }, rolled: { name: 'Enchanted', about: '', icon: 'spark', ink: 'violet' } };
export const whyPicked = (it) => (it?.pick == null ? null : it.pick === 'odd' ? ROLLS.forYou.oddWhy : ROLLS.forYou.lines.find((l) => l.id === it.pick)?.why || null);

/* ---------- names ---------- */
/* "Squeaky Rubber Boots of Spite": a catch goes in front, the strongest power behind. Uniques keep their name */
export function nameOf(it) {
  const d = defOf(it); if (!d) return ''; if (d.unique || !it.fx?.length) return d.name; const l = it.fx.map(parse).filter(Boolean), c = l.filter((e) => e.catch), p = l.filter((e) => !e.catch).sort((a, b) => b.k - a.k), of = / of /.test(d.name), front = [c[0]?.before, of ? p[0]?.before : !c[0] && p[1]?.before].filter(Boolean).join(' ');   // never two "of"s in one name
  return [it.wild ? ROLLS.wild.name : '', front, d.name].filter(Boolean).join(' ') + (p[0]?.after && !of ? ` of ${p[0].after}` : '');
}
/* ---------- numbers and words ---------- */
let P = null; export const usePieces = (p) => { P = p; };   // js/systems/gifts.js hands over what each piece is
const WHOLE = ['manaTurn', 'headStart', 'guardTurns'], r2 = (n) => Math.round(n * 1000) / 1000;
/* one piece at strength k: 1.3 at strength 1.5 becomes 1.45 */
export const scaled = (piece, v, k) => { const kind = P?.[piece]?.[0]; if (kind === 'times') return r2(v > 1 ? 1 + (v - 1) * k : 1 - (1 - v) * Math.min(k, 1.3)); if (kind === 'plus') return WHOLE.includes(piece) ? Math.max(1, Math.round(v * k)) : r2(v * k); if (kind === 'swing') return Object.fromEntries(Object.entries(v).map(([s, t]) => [s, r2(1 + (t - 1) * k)])); return v; };
export const statsOf = (e) => Object.fromEntries(Object.entries(e.stats || {}).map(([s, n]) => [s, n < 0 ? n : Math.max(1, Math.round(n * e.k))]));
const shown = (piece, v) => { const kind = P?.[piece]?.[0]; if (kind === 'swing') return shown('hurt', Object.values(v)[0]); if (WHOLE.includes(piece)) return String(v); const n = Math.abs(kind === 'times' ? v - 1 : v) * 100; return `${n < 10 && n % 1 ? Math.round(n * 10) / 10 : Math.round(n)}%`; };
export const say = (e) => e.about.replace(/\{(\w+)\}/g, (_, p) => (e.does?.[p] == null ? '?' : shown(p, scaled(p, e.does[p], e.k))));

/* ---------- what you wear ---------- */
const HOUR = () => { const h = new Date().getHours(); return h >= 20 || h < 6; };
const works = (e) => { const w = e.when; if (!w) return true; if (w.empty && w.empty.some((s) => S.worn[s])) return false; if (w.swing && ITEMS.weapons[ST.weaponId()].swing !== w.swing) return false; if (w.night && !HOUR()) return false; return true; };
export const wornList = () => Object.values(S.worn).map((id) => (id ? ST.byId(id) : null)).filter(Boolean);
/* the effects working on you now: [{ id, k, it, off }]. off = its `when` isn't met */
export const active = () => wornList().flatMap((it) => effectsOf(it).map((e) => ({ ...e, it, off: !works(e) })));
export const marks = () => Object.keys(S.marks || {}).filter((m) => MARKS[m]).map((id) => ({ id, ...MARKS[id], since: S.marks[id] }));
/* for gifts.js: [{ does }], already at their strength. Changes whenever this word does */
export const wornKey = () => `${Object.values(S.worn).join()}|${HOUR()}|${Object.keys(S.marks || {}).join()}`;
export const wornDoes = () => [...active().filter((e) => !e.off && e.does).map((e) => Object.fromEntries(Object.entries(e.does).map(([p, v]) => [p, scaled(p, v, e.k)]))), ...marks().map((m) => m.does || {})];
ST.SOURCES.push({ id: 'magic', name: 'Magic', stats: () => { const t = {}; for (const e of active()) if (!e.off) for (const [s, n] of Object.entries(statsOf(e))) t[s] = (t[s] || 0) + n; return t; }, spells: () => active().flatMap((e) => (e.off ? [] : e.spells || [])) });

/* ---------- putting on and taking off ---------- */
const slotOf = (it) => (it.kind === 'weapon' || ITEMS.weapons[it.item] ? 'weapon' : ITEMS.armour[it.item].slot);
export const catchesWorn = (except) => active().filter((e) => e.catch && e.it !== except).length;
/* may this go on now? null = yes, or { why: 'cursed' | 'tooMany', it }: `it` is what's in the way */
export function blocked(it) { const now = ST.byId(S.worn[slotOf(it)]); if (now && now !== it && cursed(now)) return { why: 'cursed', it: now }; const n = catches(it).length; if (n && catchesWorn(now) + n > RULES.mostCatches) return { why: 'tooMany', it: now }; return null; }
/* leaves its mark, the first time */
export function markFrom(it) { for (const e of effectsOf(it)) if (e.mark && MARKS[e.mark] && !(S.marks ||= {})[e.mark]) { S.marks[e.mark] = Date.now(); save(); emit('mark.left', { mark: e.mark, name: MARKS[e.mark].name }); } }
export function liftCurse(id) { const it = ST.byId(id); if (!it || !cursed(it)) return false; it.lifted = true; save(true); emit('curse.lifted', { item: defOf(it).name, id: it.item }); return true; }
export const cursedWorn = () => wornList().filter(cursed);
/* once in so many hours */
export const lifelineReady = (now = Date.now()) => now - (S.hero.saved || 0) > RULES.lifelineHours * 36e5 || (S.hero.saved || 0) > now; export const useLifeline = () => { S.hero.saved = Date.now(); };
/* wins in a row since the last rest, for things that grow */
export const streak = () => Math.min(RULES.streakMost, S.hero.streak || 0);
on('fight.won', (f) => { if (!f.easy) { S.hero.streak = Math.min(99, (S.hero.streak || 0) + 1); S.hero.grudge = false; (S.swings ||= {}); const w = ITEMS.weapons[f.weapon]?.swing; if (w) { for (const k of Object.keys(S.swings)) S.swings[k] *= .94; S.swings[w] = Math.round(((S.swings[w] || 0) + 1) * 100) / 100; } } });
on('fight.lost', () => { S.hero.streak = 0; }); on('room.rested', () => { S.hero.streak = 0; }); on('fight.fled', (f) => { if (!f.easy) S.hero.grudge = true; });

/* ---------- rolling ---------- */
const pickOne = (l, rnd) => l[Math.floor(rnd() * l.length)];
const canSit = (id, slot, d) => { const e = EFFECTS[id], only = ROLLS.onlyFor[id], l = ROLLS.places[slot]; return e && !e.only && (!l || l.includes(id)) && (!only || !!d[only]); };
const clash = (id, have) => have.includes(id) || ROLLS.notTogether.some((l) => l.includes(id) && l.some((x) => have.includes(x)));
const word = (id, k) => (k === 1 || EFFECTS[id].catch ? id : `${id}:${Math.round(k * 20) / 20}`);
/* the enchantments for one piece: { fx, wild } or null. Pure: the checker calls it thousands of times */
export function rollFx({ item, tier, boss = false, wants = null, catches: withCatch = null, always = false, strength = 1 }, rnd = Math.random) {
  const T = ROLLS.tiers[tier], d = defOf({ item }), slot = ITEMS.weapons[item] ? 'weapon' : d.slot; if (!T || d.unique || (!always && rnd() > T.magic * (boss ? ROLLS.boss.magic : 1))) return null;
  const wild = rnd() < ROLLS.wild.chance, ids = Object.keys(EFFECTS).filter((id) => canSit(id, slot, d)), have = [...(d.effects || []).map((w) => w.split(':')[0])]; let n = 1, q = rnd(); for (const p of T.powers) { if (q < p) break; q -= p; n++; } n = Math.min(n, T.powers.length) + (wild ? 1 : 0); let nCatch = (rnd() < T.catch ? 1 : 0) + (wild ? 1 : 0);
  const pw = [], ct = []; const add = (list, from) => { const l = from.filter((id) => !clash(id, have)); if (!l.length) return false; const id = pickOne(l, rnd); have.push(id); list.push(id); return true; };
  if (wants) add(pw, wants.filter((id) => EFFECTS[id] && !EFFECTS[id].only)); if (withCatch && add(ct, withCatch.filter((id) => EFFECTS[id]?.catch))) nCatch = wild ? 1 : 0; while (pw.length < n && add(pw, ids.filter((id) => !EFFECTS[id].catch))); while (nCatch-- > 0 && add(ct, ids.filter((id) => EFFECTS[id].catch)));
  const pays = 1 + ct.reduce((a, id) => a + EFFECTS[id].catch, 0) * ROLLS.catchPays, base = pays * strength * (boss ? ROLLS.boss.strength : 1) * (wild ? ROLLS.wild.strength : 1);
  const fx = [...pw.map((id) => word(id, Math.min(ROLLS.most, base * (T.strength[0] + rnd() * (T.strength[1] - T.strength[0]))))), ...ct]; return fx.length ? { fx, wild } : null;
}
/* ---------- chosen for you: which lines of rolls.js fit this save ---------- */
export function facts(s = S) {
  const st = ST.STAT_IDS.map((k) => [k, ST.stat(k)]).sort((a, b) => b[1] - a[1]), sw = Object.entries(s.swings || {}).sort((a, b) => b[1] - a[1])[0], own = s.worn.weapon && s.bag.find((i) => i.id === s.worn.weapon);
  return { swing: sw && sw[1] >= 3 ? sw[0] : own ? ITEMS.weapons[own.item]?.swing : 'punch', stat: st[0][1] >= st[1][1] + 2 ? st[0][0] : null, fled: s.counts['fight.fled'] || 0, lost: s.stats.lost || 0, won: s.stats.won || 0, perfect: (s.stats.perfect || 0) / Math.max(1, s.stats.won || 0), species: s.hero.species || null, class: s.hero.class || null, got: s.achievements || {}, beat: s.beatenKinds || {} };
}
const suits = (need, F) => Object.entries(need).every(([k, v]) => (k === 'times' ? true : k === 'beat' ? (F.beat[v] || 0) >= (need.times || 1) : k === 'got' ? !!F.got[v] : fits(F[k], v)));
export const linesFor = (F = facts()) => ROLLS.forYou.lines.filter((l) => suits(l.need, F));
/* one piece picked for this player, or null: { item, kind, fx, pick } */
export function pickForYou({ tier, mayHold }, rnd = Math.random, F = facts()) {
  const fit = linesFor(F); if (!fit.length) return null; const odd = rnd() < 1 / ROLLS.forYou.surprise, pool = odd ? ROLLS.forYou.lines : fit, sum = pool.reduce((a, l) => a + (l.weight || 1), 0); let q = rnd() * sum, L = pool[0]; for (const l of pool) if ((q -= l.weight || 1) < 0) { L = l; break; }
  const W = L.want, ids = W.items || (W.swing ? Object.keys(ITEMS.weapons).filter((k) => ITEMS.weapons[k].swing === W.swing && !ITEMS.weapons[k].always) : Object.keys(ITEMS.armour).filter((k) => ITEMS.armour[k].slot === W.slot)), ok = ids.filter((id) => mayHold(id)); if (!ok.length) return null;
  const item = pickOne(ok, rnd), r = rollFx({ item, tier, wants: W.powers, always: true, strength: ROLLS.forYou.strength }, rnd); return r && { item, kind: ITEMS.weapons[item] ? 'weapon' : 'armour', fx: r.fx, ...(r.wild ? { wild: true } : {}), pick: fit.includes(L) ? L.id : 'odd' };
}
/* ---------- uniques ---------- */
const ALL = { ...ITEMS.weapons, ...ITEMS.armour }; export const uniqueIds = Object.keys(ALL).filter((k) => ALL[k].unique);
const owned = (id) => S.bag.some((i) => i.item === id);
/* the unique this box holds, or null. boss = whose box it is. misses = how many of that boss's boxes went by without */
export function pickUnique({ tier, floor, boss, misses = 0, has = owned }, rnd = Math.random) {
  const U = ROLLS.uniques; if (boss) { const mine = uniqueIds.filter((k) => ALL[k].find.boss === boss && ALL[k].find.floor <= floor && !has(k)), ours = mine.filter((k) => ALL[k].from === 'ours'), books = mine.filter((k) => ALL[k].from === 'books'); if (books.length && rnd() < U.boss.books) return pickOne(books, rnd); if (ours.length && (misses + 1 >= U.boss.sureAfter || rnd() < U.boss.ours)) return pickOne(ours, rnd); }
  if (rnd() >= (U.box[tier] || 0)) return null; const from = rnd() < U.booksShare ? 'books' : 'ours', l = uniqueIds.filter((k) => ALL[k].from === from && ALL[k].find.floor <= floor && !has(k)); return l.length ? pickOne(l, rnd) : null;
}
/* ---------- an item that travels (trades, the chest): only what's real and allowed gets through ---------- */
export const travels = (it) => ({ item: it.item, tier: it.tier, level: it.level, ...(it.fx?.length ? { fx: it.fx.slice(0, 6) } : {}), ...(it.wild ? { wild: true } : {}), ...(it.lifted ? { lifted: true } : {}) });
export function tidy(r) { const fx = Array.isArray(r.fx) ? [...new Map(r.fx.slice(0, 6).map(parse).filter((e) => e && !e.only).map((e) => [e.id, word(e.id, e.k)])).values()] : []; return { ...(fx.length && !defOf(r)?.unique ? { fx } : {}), ...(r.wild === true && fx.length ? { wild: true } : {}), ...(r.lifted === true ? { lifted: true } : {}) }; }
/* two of the same thing only share a tile when their magic is the same too */
export const sameKey = (it) => (it.fx || []).join() + (it.pick ?? '') + (it.lifted ? 'x' : '');
/* gold for it: every power adds, a catch takes some off */
export const priceTimes = (it) => Math.max(.6, 1 + powers(it).length * .5 - catches(it).length * .15) * (defOf(it)?.unique ? 1.6 : 1);
/* what it shows on you, for js/view/oddities.js: ['squeaky', 'embers']. The same words go to friends */
export const showing = () => (S.settings.plainMagic ? [] : [...new Set(active().filter((e) => e.shows).sort((a, b) => (b.catch || 0) - (a.catch || 0)).map((e) => e.id))].slice(0, 4));
