/* The purse: how much gold you have and what earns it. Amounts: content/gold.js. Kept in S.ext.gold */
import GOLD from '../../content/gold.js'; import { save, extra } from '../core/save.js'; import { on, emit } from '../core/events.js'; import { clamp } from '../util.js'; import { today } from './days.js'; import { fx } from './gifts.js';
const purse = () => extra('gold', { n: GOLD.start });
export const gold = () => purse().n;
/* adds, or takes when negative. Gives back false, and takes nothing, when there isn't enough */
export function addGold(n) { const p = purse(); n = Math.round(+n || 0); if (p.n + n < 0) return false; p.n = clamp(p.n + n, 0, GOLD.most); save(); return true; }
export const amount = (v) => (Array.isArray(v) ? v[0] + Math.floor(Math.random() * (v[1] - v[0] + 1)) : v || 0);
/* extra() = the share a guild adds, 0.03 = 3% · said(n) shows it */
export function startGold({ more = () => 0, said = () => { } } = {}) {
  on('*', (f, name) => { const E = GOLD.earn[name]; if (!E || (f.easy && GOLD.noneFromPractice)) return; const lv = Math.max(1, f.level + (f.levelGap || 0)), n = Math.round((amount(E.gold) + (E.perLevel || 0) * lv) * (1 + more()) * (name === 'fight.won' ? today().gold : 1) * fx().gold); if (n > 0 && addGold(n)) { emit('gold.earned', { gold: n, from: name }); if (n >= GOLD.sayFrom) said(n); } });
}
