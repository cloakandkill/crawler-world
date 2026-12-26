/* Loot Boxes: earning, opening, what's inside, wearing and tossing. Data: content/loot-boxes.js, content/items.js */
import LOOT from '../../content/loot-boxes.js'; import ITEMS from '../../content/items.js'; import { S, save } from '../core/save.js'; import { emit } from '../core/events.js'; import { worthOf, defOf, byId } from '../core/stats.js'; import { weighted } from '../util.js'; import * as MG from './magic.js'; import ROLLS from '../../content/rolls.js'; import { vote } from './fan.js'; import * as ODD from './oddments.js'; import { give as giveLook } from '../customize/closet.js';
const TIERS = Object.keys(LOOT.tiers); let n = 0; const uid = () => Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 5);
export const weaponIds = Object.keys(ITEMS.weapons).filter((w) => !ITEMS.weapons[w].always && !ITEMS.weapons[w].unique), armourIds = Object.keys(ITEMS.armour).filter((a) => !ITEMS.armour[a].unique);
/* what a box may hold on this floor at this tier (`floor` and `tier` in content/items.js), and one of them */
export const mayHold = (id, tier, floor) => { const d = ITEMS.weapons[id] || ITEMS.armour[id]; return (d.floor || 0) <= floor && (!d.tier || TIERS.indexOf(d.tier) <= TIERS.indexOf(tier)); };
const one = (ids, tier, floor, rnd) => { const l = ids.filter((id) => mayHold(id, tier, floor)), own = l.filter((id) => (ITEMS.weapons[id] || ITEMS.armour[id]).tier); return own.length && rnd() < .35 ? own[Math.floor(rnd() * own.length)] : l[Math.floor(rnd() * l.length)]; };   // a third of the time, one of the rarer ones
const snack = (tier, rnd) => weighted(Object.fromEntries(Object.entries(ITEMS.snacks).map(([k, d]) => [k, d.shop && !d.chance ? 0 : d.chance?.[tier] ?? d.chance?.gold ?? 1])), rnd);
/* extra: what else to keep on the box. from: the boss whose box it is, so it can hold that boss's own piece (content/uniques.js): { from: 'boar_ball' } */
export function giveBox([box, tier], why, extra) { if (!LOOT.boxes[box]) return null; const b = { id: uid(), box, tier, why: why || '', ...extra }; S.boxes.push(b); save(); emit('loot.earned', { box, tier, why }); return b; }
/* what comes out. Pure: the checker calls this 10,000 times */
export function roll(box, tier, level, { rnd = Math.random, lucky = false, first = false, floor = S.floor.number, magic = true, from = null, misses = 0, forYou = false, has } = {}) {
  const B = LOOT.boxes[box].tiers[tier], out = []; let better = false; for (let i = 0; i < B.items; i++) {
    let kind = weighted(B.from, rnd); if (first && i === 0) kind = 'weapon'; if (first && i === 1) kind = 'armour'; if (kind === 'snack') { out.push({ kind, item: snack(tier, rnd) }); continue; }
    let t = TIERS.indexOf(tier); if (rnd() < B.better || (lucky && !better && i === B.items - 1)) { t = Math.min(TIERS.length - 1, t + 1); better = true; } out.push({ kind, item: one(kind === 'weapon' ? weaponIds : armourIds, TIERS[t], floor, rnd), tier: TIERS[t], level: Math.max(1, level + (rnd() < .3 ? 1 : 0)) });
  }
  if (lucky && !better) { const g = out.find((o) => o.tier); if (g) g.tier = TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(tier) + 1)]; else { const up = TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(tier) + 1)]; out.push({ kind: 'weapon', item: one(weaponIds, up, floor, rnd), tier: up, level }); } better = true; }
  /* magic: one of a kind, one picked for you, and what's rolled on the rest (content/rolls.js). Snacks and the very first box stay plain */
  if (magic && !first) { const at = () => out.findIndex((o) => o.tier && !o.unique && o.pick == null), put = (i, o) => { if (i < 0) out.push(o); else out[i] = o; }; const u = MG.pickUnique({ tier, floor, boss: from, misses, ...(has ? { has } : {}) }, rnd); if (u) put(at(), { kind: ITEMS.weapons[u] ? 'weapon' : 'armour', item: u, tier: (ITEMS.weapons[u] || ITEMS.armour[u]).tier, level: Math.max(1, level), unique: true });
    if (forYou && rnd() < (ROLLS.forYou.chance[box] || 0)) { const i = at(), t = i < 0 ? tier : out[i].tier, p = MG.pickForYou({ tier: t, mayHold: (id) => mayHold(id, t, floor) }, rnd); if (p) put(i, { ...p, tier: t, level: Math.max(1, level) }); }
    for (const o of out) if (o.tier && !o.unique && !o.fx) { const r = MG.rollFx({ item: o.item, tier: o.tier, boss: box === 'boss' }, rnd); if (r) { o.fx = r.fx; if (r.wild) o.wild = true; } } }
  return { items: out, better };
}
/* the one lock on every box, whichever way somebody gets here: js/game.js sets it to "only in a Safe Room" */
export const LOCK = { mayOpen: () => true };
/* a Fan Box: the universe votes when it's opened, once (js/systems/fan.js). Older ones already hold what friends voted for: { holds: [things], pick } */
export function voted(b) { if (b.box !== 'fan' || b.holds?.length || !LOCK.mayOpen()) return null; if (!b.poll) { b.poll = vote(b.tier); save(true); } return b.poll; }
/* the rare one, where you choose: the things to choose from, or null */
export const picksFrom = (b) => (b.pick && b.holds?.length > 1 ? b.holds.map((h) => ({ ...h, kind: ITEMS.weapons[h.item] ? 'weapon' : 'armour' })) : voted(b)?.pick ? b.poll.things : null);
export function openBox(id, choice = 0) {
  const b = S.boxes.find((x) => x.id === id); if (!b || !LOCK.mayOpen()) return null; if (b.holds?.length) return handOver(b, [b.holds[choice] || b.holds[0]].map((h) => ({ ...h, kind: ITEMS.weapons[h.item] ? 'weapon' : 'armour' })));
  const P = voted(b); if (P) return handOver(b, P.pick ? [P.things[choice] || P.things[0]] : P.win.map((i) => P.things[i]));
  const luck = (S.luck[b.box] = (S.luck[b.box] || 0) + 1), r = roll(b.box, b.tier, S.hero.level, { lucky: luck >= LOOT.boxes[b.box].luckyAfter, first: S.opened === 0, from: b.from, misses: b.from ? S.luck['of:' + b.from] || 0 : 0, forYou: S.stats.won >= ROLLS.forYou.after }); if (r.better) S.luck[b.box] = 0; if (b.from) S.luck['of:' + b.from] = r.items.some((i) => i.unique && (ITEMS.weapons[i.item] || ITEMS.armour[i.item]).find.boss === b.from) ? 0 : (S.luck['of:' + b.from] || 0) + 1;
  return handOver(b, r.items);
}
function handOver(b, items) {
  S.boxes = S.boxes.filter((x) => x !== b); S.opened++; const got = items.map((i) => { if (i.kind === 'snack') { S.snacks[i.item] = (S.snacks[i.item] || 0) + (i.n || 1); return i; } if (i.kind === 'odd') { ODD.add(i.item); return i; } if (i.kind === 'look') { giveLook(i.item); return i; } const it = { id: uid(), kind: i.kind, item: i.item, tier: i.tier, level: i.level, floor: S.floor.number, isNew: true, ...(i.fx ? { fx: i.fx } : {}), ...(i.wild ? { wild: true } : {}), ...(i.pick != null ? { pick: i.pick } : {}) }; S.bag.push(it); return i.mood ? { ...i, ...it } : it; }); save(true); for (const it of got) if (it.level && it.id && MG.isMagic(it)) emit('magic.found', { item: MG.nameOf(it), id: it.item, tier: it.tier, kind: MG.kindOf(it), wild: !!it.wild, catches: MG.catches(it).length }); emit('loot.opened', { box: b.box, tier: b.tier, items: got.length, ...(got[0]?.mood ? { mood: got[0].mood } : {}) }); return { ...b, got };
}
export const slotOf = (it) => (it.kind === 'weapon' ? 'weapon' : ITEMS.armour[it.item].slot);
/* put something on. False when a curse or too many catches are in the way: ask MG.blocked(it) first to say why */
export function equip(id) { const it = byId(id); if (!it || MG.blocked(it)) return false; const slot = slotOf(it), was = byId(S.worn[slot]); S.worn[slot] = id; it.isNew = false; if (was && was !== it) dust(was); save(); emit('gear.equipped', { item: MG.nameOf(it), id: it.item, tier: it.tier, slot, magic: MG.kindOf(it) || '', cursed: MG.cursed(it), catches: MG.catchesWorn(null) }); MG.markFrom(it); return true; }
/* a `fleeting` piece doesn't survive being taken off */
const dust = (it) => { if (!defOf(it)?.fleeting) return false; S.bag = S.bag.filter((x) => x !== it); emit('gear.dust', { item: defOf(it).name, id: it.item }); return true; };
export function takeOff(slot, force) { const it = byId(S.worn[slot]); if (it && MG.cursed(it) && !force) return false; S.worn[slot] = null; if (it) dust(it); save(); emit('gear.removed', { slot }); return true; }
export function toss(id) { const it = byId(id); if (!it) return; if (Object.values(S.worn).includes(id) && MG.cursed(it)) return; for (const s of Object.keys(S.worn)) if (S.worn[s] === id) S.worn[s] = null; S.bag = S.bag.filter((x) => x.id !== id); save(); emit('gear.tossed', { item: defOf(it).name, tier: it.tier }); }
export const wornItems = () => Object.fromEntries(Object.entries(S.worn).map(([k, v]) => [k, v ? byId(v) : null]));
/* how much better than what you're wearing: + or - */
/* put an item in the bag, e.g. from a trade: addItem({ item: 'duvet_cape', tier: 'gold', level: 3 }). A traded thing keeps its id */
export function addItem({ item, tier = 'bronze', level = S.hero.level, id = uid(), ...more }) { const it = { id, kind: ITEMS.weapons[item] ? 'weapon' : 'armour', item, tier, level, floor: S.floor.number, isNew: true, ...MG.tidy({ item, ...more }) }; S.bag.push(it); save(); emit('gear.gained', { item: defOf(it).name, id: item, tier }); return it; }
export const gain = (it) => Math.round((worthOf(it) - worthOf(byId(S.worn[slotOf(it)]))) * 10) / 10;
