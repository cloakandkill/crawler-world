/* =====================================================================
   QUICK FEET: the sums behind catching a monster unaware and running from a
   fight. No drawing and no map in here, so js/fight.js and the checker can
   use it. Numbers: content/stealth.js and content/tempers.js
   ===================================================================== */
import T from '../content/tempers.js'; import D from '../content/stealth.js'; import SET from '../content/settings.js'; import MONSTERS from '../content/monsters.js';
import { S } from './core/save.js'; import * as ST from './core/stats.js'; import { clamp } from './util.js';

/* a monster's temper with its own changes on top */
const made = new Map();
export function temperOf(id) { let t = made.get(id); if (!t) { const w = T.who[id] || T.otherwise, o = typeof w === 'string' ? { is: w } : w; made.set(id, t = { ...T.kinds[o.is], ...o, is: o.is }); } return t; }

/* how quick you are: 1 is ordinary. Dexterity counts once there are stats */
export const heroSpeed = () => 1 + clamp(((ST.stat?.('dexterity') ?? 4) - 4) * D.dexterity.faster, -.2, D.dexterity.most);

/* the chance to get out of a fight, 0 to 1. Practice and the gentle first fights always let you go */
export function leaveChance({ foe, level, tries = 0, easy }) {
  const L = D.leave, t = temperOf(foe); if (easy || S.stats.won < SET.fights.dodge.gentle.wins) return 1;
  const quick = (heroSpeed() - t.speed * (t.danger || 1)) * L.perSpeed, above = Math.min(L.levelMost, Math.max(0, level - S.hero.level) * L.perLevel);
  return Math.round(clamp(L.base + quick - above + tries * L.perTry, L.least, L.most) * 20) / 20;
}
/* what an unnoticed first strike is worth */
export const ambushOf = (foe) => (MONSTERS[foe].boss ? D.ambush.boss : D.ambush);
