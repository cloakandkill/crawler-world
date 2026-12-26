/* =====================================================================
   HOW FAST YOU LEVEL: the level that belongs to today, and what XP is
   worth because of it.                           guide: docs/PACE.md
   Numbers and words: content/pace.js. All XP goes through earn(): gainXp in
   js/game.js calls it.
     S.pace = { days, key, from: [level, days], skipped, told }   days you've played, on all floors together · levels lost to days you skipped
   ===================================================================== */
import P from '../../content/pace.js'; import FLOORS from '../../content/floors/index.js'; import { S, save } from '../core/save.js'; import { emit, on } from '../core/events.js'; import * as ST from '../core/stats.js'; import { keyNow, later, DROP_TIMES } from './days.js'; import { clamp } from '../util.js';
const LIST = FLOORS.filter((f) => f.number > 0).sort((a, b) => a.number - b.number);
const cardOf = (f, from) => { const c = P.floors[f.id]; return { from, to: from + P.others.levels, shape: 1, ...c, days: c?.days || f.timerDays || P.others.days }; };
/* your own deepest floor. A visit to a friend's floor doesn't count */
const deepest = () => { const own = S.trip?.floor || S.floor; return Math.max(1, own.number, ...own.cleared.map((n) => n + 1)); };
/* the level for the end of day `days`, for somebody who has got as far as floor `deep` */
export function lineAt(days, deep = 99) {
  let d = days, end = 1; for (const f of LIST) { const c = cardOf(f, end); if (d <= c.days) return c.from + (c.to - c.from) * (Math.max(0, d) / c.days) ** c.shape; d -= c.days; end = c.to; if (f.number >= deep) return end; } return end;
}
/* the save's own count. An old save starts with the days it has surely played */
export function mine() {
  if (S.pace) return S.pace; const own = S.trip?.floor || S.floor, days = Math.max(1, own.playDays.length + own.cleared.length * 2); S.pace = { days, key: null, from: null, told: 0 };
  if (S.hero.level > lineAt(days, deepest()) + 1) S.pace.from = [S.hero.level, days]; return S.pace;
}
/* today's level */
export function line() { const M = mine(), base = Math.max(1, lineAt(M.days, deepest()) - (M.skipped || 0)); return M.from ? Math.max(base, M.from[0] + P.headStart * (M.days - M.from[1] + 1)) : base; }
const at = (level, xp) => level + clamp(xp / ST.xpNeeded(level), 0, .999);
/* what 1 XP counts for at this exact level (6.5 = halfway to 7) */
export function worth(level = at(S.hero.level, S.hero.xp), l = line()) { if (!P.on) return 1; const gap = l - level; return gap > 0 ? Math.min(P.behind.most, 1 + P.behind.each * gap) : Math.max(P.ahead.least, P.ahead.each ** Math.max(0, -gap - P.ahead.free)); }
/* how much of n XP reaches you. In small steps, so one big prize can't jump far past the line */
export function earn(n) {
  if (!P.on || n <= 0) return n; const l = line(); let level = S.hero.level, xp = S.hero.xp, got = 0;
  for (let i = 0; n > 1e-6 && i < 4000; i++) { const need = ST.xpNeeded(level), w = worth(at(level, xp), l), step = Math.min(need / 12, need - xp + .001, n * w); got += step; xp += step; n -= step / w; if (xp >= need) { xp -= need; level++; } }
  return Math.max(1, Math.round(got));
}
/* a new day of play begins with its first fight, or with a sleep */
export function dayPlayed() { const M = mine(), k = keyNow(); if (M.key && !later(k, M.key)) return; if (M.key) M.days++; M.key = k; save(); }
on('*', (f, name) => { if ((name === 'fight.won' || name === 'fight.lost') && !f.easy) dayPlayed(); if (name === 'day.slept') dayPlayed(); if (name === 'floor.cleared' && f.left > 0) { const M = mine(); M.skipped = (M.skipped || 0) + f.left * P.skipped; save(); } });
/* past today's level monsters also drop fewer boxes */
DROP_TIMES.push(() => (worth() < .5 ? P.ahead.boxes : 1));
/* once a day: you've just gone past it */
export function crossed() { const M = mine(); if (!P.on || M.told === M.days || at(S.hero.level, S.hero.xp) < line() + P.ahead.free) return; M.told = M.days; emit('pace.ahead', { days: M.days }); }
/* devmode set your level: from here on this is where you are */
export function restart() { const M = mine(); M.from = S.hero.level > lineAt(M.days, deepest()) + 1 ? [S.hero.level, M.days] : null; M.told = 0; }
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k]);
/* for the screens: { name, line, about, slow } */
export function say() { if (!P.on || !S.floor.number) return null; const w = worth(), n = Math.floor(line() + .05), W = P.words; return { name: W.name, line: fill(W.line, { n }), about: line() - at(S.hero.level, S.hero.xp) >= .8 ? fill(W.behind, { times: (Math.round(w * 10) / 10) }) : w < .95 ? W.ahead : W.onIt, n, w }; }
export const words = P.words;
