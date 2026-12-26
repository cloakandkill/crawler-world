/* Odd things: the junk from Fan Boxes. How many you have, using them (nothing happens), selling them.
   In the save: S.ext.oddments = { wet_leaf: 2 }. Data: content/oddments.js · guide: docs/FAN-BOXES.md */
import ODDMENTS from '../../content/oddments.js'; import { S, save, extra } from '../core/save.js'; import { emit } from '../core/events.js'; import { addGold } from './gold.js';
const mine = () => extra('oddments', {}); let last = '';
export const oddment = (id) => (Object.hasOwn(ODDMENTS, id) ? ODDMENTS[id] : null);
/* [[id, how many]], and only ones this version of the game knows */
export const owned = () => Object.entries(mine()).filter(([id, n]) => n > 0 && oddment(id)), count = () => owned().reduce((n, [, k]) => n + k, 0);
export function add(id, n = 1) { if (!oddment(id)) return false; const m = mine(); m[id] = (m[id] || 0) + n; save(); emit('oddment.gained', { id, item: oddment(id).name }); return true; }
export function drop(id, n = 1) { const m = mine(); if (!(m[id] >= n)) return false; m[id] -= n; if (!m[id]) delete m[id]; save(); return true; }
export function sell(id, n = 1) { const d = oddment(id); if (!d || !(mine()[id] >= n)) return 0; const g = d.gold * n; if (!addGold(g)) return 0; drop(id, n); emit('oddment.sold', { id, item: d.name, gold: g }); save(true); return g; }
/* what happens: a line, never the same twice running */
export function use(id) { const d = oddment(id); if (!d || !mine()[id]) return ''; const l = d.use.filter((x) => x !== last), t = l[Math.floor(Math.random() * l.length)] || d.use[0]; last = t; emit('oddment.used', { id, item: d.name }); return t; }
