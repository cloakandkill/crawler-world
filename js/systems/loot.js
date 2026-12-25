/* Loot Boxes: earning, opening, what's inside, wearing and tossing. Data: content/loot-boxes.js, content/items.js */
import LOOT from '../../content/loot-boxes.js'; import ITEMS from '../../content/items.js'; import { S, save } from '../core/save.js'; import { emit } from '../core/events.js'; import { worthOf, defOf, byId } from '../core/stats.js'; import { weighted, pick } from '../util.js';
const TIERS = Object.keys(LOOT.tiers); let n = 0; const uid = () => Date.now().toString(36) + (n++).toString(36) + Math.random().toString(36).slice(2, 5);
export const weaponIds = Object.keys(ITEMS.weapons).filter((w) => !ITEMS.weapons[w].always), armourIds = Object.keys(ITEMS.armour);
export function giveBox([box, tier], why) { if (!LOOT.boxes[box]) return null; const b = { id: uid(), box, tier, why: why || '' }; S.boxes.push(b); save(); emit('loot.earned', { box, tier, why }); return b; }
/* what comes out. Pure: the checker calls this 10,000 times */
export function roll(box, tier, level, { rnd = Math.random, lucky = false, first = false } = {}) {
  const B = LOOT.boxes[box].tiers[tier], out = []; let better = false; for (let i = 0; i < B.items; i++) {
    let kind = weighted(B.from, rnd); if (first && i === 0) kind = 'weapon'; if (first && i === 1) kind = 'armour'; if (kind === 'snack') { out.push({ kind, item: rnd() < (tier === 'gold' ? .4 : .15) ? 'flapjack' : 'flat_cola' }); continue; }
    let t = TIERS.indexOf(tier); if (rnd() < B.better || (lucky && !better && i === B.items - 1)) { t = Math.min(TIERS.length - 1, t + 1); better = true; } out.push({ kind, item: pick(kind === 'weapon' ? weaponIds : armourIds, rnd), tier: TIERS[t], level: Math.max(1, level + (rnd() < .3 ? 1 : 0)) });
  }
  if (lucky && !better) { const g = out.find((o) => o.tier); if (g) g.tier = TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(tier) + 1)]; else out.push({ kind: 'weapon', item: pick(weaponIds, rnd), tier: TIERS[Math.min(TIERS.length - 1, TIERS.indexOf(tier) + 1)], level }); better = true; } return { items: out, better };
}
export function openBox(id) {
  const b = S.boxes.find((x) => x.id === id); if (!b) return null; const luck = (S.luck[b.box] = (S.luck[b.box] || 0) + 1), r = roll(b.box, b.tier, S.hero.level, { lucky: luck >= LOOT.boxes[b.box].luckyAfter, first: S.opened === 0 }); if (r.better) S.luck[b.box] = 0;
  S.boxes = S.boxes.filter((x) => x !== b); S.opened++; const got = r.items.map((i) => { if (i.kind === 'snack') { S.snacks[i.item] = (S.snacks[i.item] || 0) + 1; return i; } const it = { id: uid(), kind: i.kind, item: i.item, tier: i.tier, level: i.level, floor: S.floor.number, isNew: true }; S.bag.push(it); return it; }); save(true); emit('loot.opened', { box: b.box, tier: b.tier, items: got.length }); return { ...b, got };
}
export const slotOf = (it) => (it.kind === 'weapon' ? 'weapon' : ITEMS.armour[it.item].slot);
export function equip(id) { const it = byId(id); if (!it) return; S.worn[slotOf(it)] = id; it.isNew = false; save(); emit('gear.equipped', { item: defOf(it).name, id: it.item, tier: it.tier, slot: slotOf(it) }); }
export function takeOff(slot) { S.worn[slot] = null; save(); emit('gear.removed', { slot }); }
export function toss(id) { const it = byId(id); if (!it) return; for (const s of Object.keys(S.worn)) if (S.worn[s] === id) S.worn[s] = null; S.bag = S.bag.filter((x) => x.id !== id); save(); emit('gear.tossed', { item: defOf(it).name, tier: it.tier }); }
export const wornItems = () => Object.fromEntries(Object.entries(S.worn).map(([k, v]) => [k, v ? byId(v) : null]));
/* how much better than what you're wearing: + or - */
/* put an item in the bag, e.g. from a trade: addItem({ item: 'duvet_cape', tier: 'gold', level: 3 }) */
export function addItem({ item, tier = 'bronze', level = S.hero.level }) { const it = { id: uid(), kind: ITEMS.weapons[item] ? 'weapon' : 'armour', item, tier, level, floor: S.floor.number, isNew: true }; S.bag.push(it); save(); emit('gear.gained', { item: defOf(it).name, id: item, tier }); return it; }
export const gain = (it) => Math.round((worthOf(it) - worthOf(byId(S.worn[slotOf(it)]))) * 10) / 10;
