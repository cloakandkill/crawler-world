/* =====================================================================
   GEAR AS CLOTHES: turns worn armour into something the hero is dressed in,
   in place of the player's own clothes. The lists: content/customize/gear.js
     geared(look, worn)   the look with the armour on
     garmentOf(item)      { part, c: [colours], p, pc, ... } or null (it's carried as a model)
     packGear / openGear  worn gear as a few letters, for friends' screens
   ===================================================================== */
import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import GEAR from '../../content/customize/gear.js'; import WARD from '../../content/customize/wardrobe.js';
export const gearOf = (it) => (it && (ITEMS.weapons[it.item] || ITEMS.armour[it.item] || (it.slot && it.garment ? it : null))) || null, SLOTS = Object.keys(GEAR.replaces), MODEL_FIRST = ['head', 'back', 'hands'];
const PARTS = new Map(); for (const i of WARD.items) if (!PARTS.has(i.part)) PARTS.set(i.part, i.colours);
const colour = (c, it, d) => { if (c?.[0] === '#') return c; const T = (LOOT.tiers[it.tier] || LOOT.tiers.bronze).colours; return c === 'main' ? it.main || d.main || '#b8a890' : c === 'dark' ? T.body : c === 'glow' ? T.glow : T.metal; };
export function garmentOf(it) {                                         // an item can bring its own `garment` (one of a kind), otherwise its line in content/items.js has it
  const d = gearOf(it); if (!d || !d.slot || !GEAR.replaces[d.slot]) return null; let g = it.garment || d.garment; if (!g) { if (d.arm || (d.model && MODEL_FIRST.includes(d.slot))) return null; g = GEAR.otherwise[d.icon] && GEAR.shapes[GEAR.otherwise[d.icon]]?.slot === d.slot ? GEAR.otherwise[d.icon] : GEAR.otherwise[d.slot]; }
  if (typeof g === 'string') g = { shape: g }; const S = GEAR.shapes[g.shape] || {}, base = S.colours || PARTS.get(g.shape) || ['main', 'dark', 'tier'], mine = g.colours || (d.main && !d.garment && !it.garment && base[0][0] === '#' ? ['main'] : []);
  return { part: g.shape, c: [0, 1, 2].map((i) => colour(mine[i] || base[i] || base[0], it, d)), p: g.p ?? S.p ?? 0, pc: g.pc || S.pc || '#2a2430', print: g.print || null, backPrint: g.backPrint || null, printColours: g.printColours, hides: g.hides || S.hides || [] };
}
export function geared(L, worn = {}) {
  const wear = { ...L.wear }, o = { ...L, wear }; for (const slot of SLOTS) { const it = worn[slot], d = gearOf(it); if (!d) continue; if (!d.arm) for (const s of GEAR.replaces[slot]) delete wear[s]; const g = garmentOf(it); if (!g) continue; for (const s of g.hides) if (!worn[Object.keys(GEAR.replaces).find((k) => GEAR.replaces[k].includes(s))]) delete wear[s]; wear[GEAR.replaces[slot][0]] = { gear: true, ...g }; if (slot === 'body') { o.print = g.print; o.backPrint = g.backPrint; if (g.printColours) o.printColours = g.printColours; } } return o;
}
/* what the dressing depends on: when this changes the hero is dressed again */
export const dressKey = (worn = {}) => SLOTS.map((s) => { const it = worn[s]; return it ? [it.item, garmentOf(it) ? it.tier + JSON.stringify(it.garment || '') : 'model'].join() : ''; }).join('|');
export const packGear = (worn = {}) => { const o = {}; for (const s of ['weapon', ...SLOTS]) if (worn[s]) o[s] = [worn[s].item, worn[s].tier, ...(worn[s].garment ? [worn[s].garment] : [])]; return Object.keys(o).length ? JSON.stringify(o) : ''; };
export function openGear(t) { const o = {}; try { for (const [s, v] of Object.entries(JSON.parse(t || '{}'))) { const it = { item: String(v[0]), tier: LOOT.tiers[v[1]] ? v[1] : 'bronze', ...(v[2] && typeof v[2] === 'object' ? { garment: v[2] } : {}) }, d = gearOf(it); if (d && (d.slot || 'weapon') === s) o[s] = it; } } catch (e) { } return o; }
