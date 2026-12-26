/* =====================================================================
   GEAR AS CLOTHES: turns worn armour into something the hero is dressed in,
   in place of the player's own clothes. The lists: content/customize/gear.js
     geared(look, worn)   the look with the armour on
     garmentOf(item)      { part, c: [colours], p, pc, ... } or null (its model is hung on instead)
     partOf(item)         'feet', 'waist' ... or null: which part of the person it covers
   ===================================================================== */
import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import GEAR from '../../content/customize/gear.js'; import WARD from '../../content/customize/wardrobe.js';
/* { item, tier } from the Bag, or { slot, look, tier } straight from a test page */
export const gearOf = (it) => (it && (ITEMS.weapons[it.item] || ITEMS.armour[it.item] || (it.slot && it.look ? it : null))) || null, SLOTS = Object.keys(ITEMS.slots);
const PARTS = new Map(); for (const i of WARD.items) if (!PARTS.has(i.part)) PARTS.set(i.part, i); const shapeOf = (d) => (typeof d.look === 'string' ? { shape: d.look } : d.look) || {};
const colour = (c, it, d) => { if (c?.[0] === '#') return c; const T = (LOOT.tiers[it.tier] || LOOT.tiers.bronze).colours; return c === 'main' ? d.main || '#b8a890' : c === 'dark' ? T.body : c === 'glow' ? T.glow : T.metal; };
export function partOf(it) { const d = gearOf(it); if (!d?.slot) return null; const k = GEAR.kinds[d.garment], s = GEAR.shapes[shapeOf(d).shape]?.slot; return s || (d.garment in GEAR.kinds ? k?.[0] || null : GEAR.replaces[d.slot] ? d.slot : null); }
export function garmentOf(it) {
  const d = gearOf(it), g = d && shapeOf(d), shape = g && (g.shape || GEAR.kinds[d.garment]?.[1]); if (!shape || shape === 'model' || !partOf(it)) return null;
  const S = GEAR.shapes[shape] || PARTS.get(shape) || {}, base = S.colours || ['main', 'dark', 'tier'], mine = g.colours || (d.main ? ['main'] : []);
  return { part: shape, c: [0, 1, 2].map((i) => colour(mine[i] || base[i] || base[0], it, d)), p: g.p ?? S.p ?? 0, pc: g.pc || S.pc || '#2a2430', print: g.print || null, backPrint: g.backPrint || null, printColours: g.printColours, hides: g.hides || S.hides || [] };
}
export function geared(L, worn = {}) {
  const wear = { ...L.wear }, o = { ...L, wear }, on = SLOTS.map((s) => worn[s]).filter((i) => gearOf(i)), parts = on.map(partOf);
  for (const [i, it] of on.entries()) if (parts[i] && !gearOf(it).arm) for (const s of GEAR.replaces[parts[i]]) delete wear[s];      // a shield leaves the gloves on
  for (const [i, it] of on.entries()) { const d = gearOf(it), g = garmentOf(it); for (const s of g?.hides || []) if (!parts.some((p) => p && GEAR.replaces[p].includes(s))) delete wear[s]; if (d.hides?.includes('glasses')) delete wear.eyewear; if (!g) continue; wear[GEAR.replaces[parts[i]][0] || parts[i]] = { gear: true, ...g }; if (parts[i] === 'body') { o.print = g.print; o.backPrint = g.backPrint; if (g.printColours) o.printColours = g.printColours; } } return o;
}
/* what the dressing depends on: when this changes the hero is dressed again */
export const dressKey = (worn = {}) => SLOTS.map((s) => (worn[s] ? `${worn[s].item || JSON.stringify(worn[s].look)}|${worn[s].tier}` : '')).join();
