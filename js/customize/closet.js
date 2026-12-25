/* What this player may wear, and their saved looks. Kept in the save as S.wardrobe = { own: [ids], fresh: [ids], looks: [look, ...] }.
   Everything without `get` in content/customize/wardrobe.js is everybody's from the start. */
import { S, save } from '../core/save.js'; import { on, emit } from '../core/events.js'; import WARD from '../../content/customize/wardrobe.js'; import ACH from '../../content/achievements.js'; import LOOT from '../../content/loot-boxes.js'; import SCREEN from '../../content/customize/screen.js'; import { ITEM } from './look.js';
const mine = () => { const w = (S.wardrobe ||= {}); w.own ||= []; w.fresh ||= []; w.looks ||= []; return w; }, TIERS = Object.keys(LOOT.tiers);
let all = false; export const unlockAll = (on = true) => { all = on; };      // for testing: everything can be worn, nothing is given
export const owns = (id) => { const g = ITEM[id]?.get; return !g || all || mine().own.includes(id) || !!(g.achievement && S.achievements[g.achievement]); };
export const isFresh = (id) => mine().fresh.includes(id), seen = (id) => { const w = mine(); if (w.fresh.includes(id)) { w.fresh = w.fresh.filter((x) => x !== id); save(); } }, freshCount = () => mine().fresh.length;
/* how to get something, in words */
export const howTo = (id) => { const g = ITEM[id]?.get, W = SCREEN.words.earned; if (!g) return ''; if (g.achievement) { const a = ACH.find((x) => x.id === g.achievement); return W.achievement + (a ? `${a.name}. ${a.about}` : g.achievement); } return W.box + LOOT.tiers[g.box].name + W.boxLine; };
export function give(id) { const w = mine(); if (!ITEM[id] || w.own.includes(id)) return false; w.own.push(id); w.fresh.push(id); save(); emit('wardrobe.gained', { id, name: ITEM[id].name, slot: ITEM[id].slot }); return true; }
export const looks = () => mine().looks; export function keepLook(i, L) { const w = mine(); w.looks[i] = L; for (let k = 0; k < w.looks.length; k++) w.looks[k] ??= null; save(true); }
on('achievement.earned', (f) => { for (const i of WARD.items) if (i.get?.achievement === f.id) give(i.id); });
on('loot.opened', (f) => { const t = TIERS.indexOf(f.tier), can = WARD.items.filter((i) => i.get?.box && TIERS.indexOf(i.get.box) <= t && !owns(i.id)); if (can.length && Math.random() < SCREEN.boxChance + t * .08) give(can[Math.floor(Math.random() * can.length)].id); });
