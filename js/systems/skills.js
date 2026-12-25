/* =====================================================================
   SKILLS: what makes them grow, and what they do for you.
   guide: docs/SKILLS.md · every number and word: content/skills.js
   It listens to the event list, so nothing else has to know about it. What a
   skill gives goes through the same two doors as stats and classes:
     ST.MORE    adds to the words of content/stats.js (dodge, prices ...)
     GIVERS     adds to the pieces of js/systems/gifts.js (fx())
   In the save: S.ext.skills = { xp: { dodge: 212 }, met: true }
   ===================================================================== */
import D from '../../content/skills.js'; import CLASSES from '../../content/classes.js'; import ITEMS from '../../content/items.js'; import { S, save, extra } from '../core/save.js'; import * as ST from '../core/stats.js'; import { on, emit } from '../core/events.js'; import { GIVERS, PIECES } from './gifts.js'; import { allFit, clamp } from '../util.js';
export const LIST = D.list, IDS = Object.keys(LIST);
const mine = () => { const m = extra('skills', { xp: {} }); m.xp ||= {}; return m; };

/* ---------- levels ---------- */
/* xp to reach each level: 0 for level 1, and so on up to the most there can be */
export const LADDER = [0]; for (let n = 1; n < D.mostWithClass; n++) LADDER[n] = LADDER[n - 1] + Math.round(D.pace.base * n ** D.pace.steeper);
/* somebody whose class is made for it can go further */
export const mostOf = (id, cls = S.hero.class) => { const k = LIST[id]; return cls && (k.further?.includes(cls) || (k.swing && CLASSES[cls]?.likes?.includes(k.swing))) ? D.mostWithClass : D.most; };
export const xpOf = (id) => +mine().xp[id] || 0;
/* 0 = you haven't started it */
export function levelOf(id, xp = xpOf(id)) { if (!(xp > 0)) return 0; let l = 1; while (l < mostOf(id) && xp >= LADDER[l]) l++; return l; }
/* how far to the next level, 0 to 1. Full at the top */
export function progress(id) { const l = levelOf(id); if (!l) return 0; if (l >= mostOf(id)) return 1; return clamp((xpOf(id) - LADDER[l - 1]) / (LADDER[l] - LADDER[l - 1]), 0, 1); }
export const known = () => IDS.filter((id) => levelOf(id));

/* ---------- what they give ---------- */
const swingNow = () => ITEMS.weapons[ST.weaponId()]?.swing;
export const giftsOf = (id, level = levelOf(id)) => D.gifts.filter((n) => level >= n).map((n) => LIST[id].gifts[n]);
const active = (g) => !g.with || g.with === swingNow();
/* "small" is a list of monsters, so it becomes an `against` */
const spell = (does, k, each) => { const { small, ...rest } = does; if (small) rest.against = [{ who: k.small, times: each ? 1 + small : small }]; return rest; };
/* one level's `gives`, times the level, as pieces */
export function perLevel(id, level) {
  const out = {}; for (const [p, v] of Object.entries(LIST[id].gives.does || {})) { if (p === 'small') { out.small = v * level; continue; } const kind = PIECES[p]?.[0]; out[p] = kind === 'swing' ? Object.fromEntries(Object.entries(v).map(([s, n]) => [s, 1 + n * level])) : kind === 'times' ? 1 + v * level : v * level; } return spell(out, LIST[id], true);
}
GIVERS.push({
  key: () => `${swingNow()}|${IDS.map((id) => levelOf(id)).join('.')}`,
  does: () => known().flatMap((id) => { const l = levelOf(id); return [perLevel(id, l), ...giftsOf(id, l).filter((g) => g.does && active(g)).map((g) => spell(g.does, LIST[id]))]; }),
});
ST.MORE.push((e) => { let n = 0; for (const id of IDS) { const k = LIST[id], each = k.gives.effects?.[e], has = each || Object.values(k.gifts).some((g) => g.effects?.[e]); if (!has) continue; const l = levelOf(id); if (!l) continue; n += (each || 0) * l; for (const g of giftsOf(id, l)) if (g.effects?.[e] && active(g)) n += g.effects[e]; } return n; });

/* ---------- growing ---------- */
const NEWS = []; export const news = () => NEWS.splice(0);   // what happened since you last asked: [{ id, level, learned, gift }]
export function train(id, xp) {
  if (!(xp > 0)) return; const m = mine(), was = levelOf(id); m.xp[id] = Math.round(Math.min(LADDER[mostOf(id) - 1], (m.xp[id] || 0) + xp) * 100) / 100; const now = levelOf(id); if (now === was) return;
  for (let l = was + 1; l <= now; l++) { const gift = LIST[id].gifts[l] || null, f = { skill: id, name: LIST[id].name, to: l }; NEWS.push({ id, level: l, learned: l === 1, gift }); if (l === 1) emit('skill.learned', f); else emit('skill.up', f); if (gift) emit('skill.gift', { ...f, gift: gift.name }); } save();
}
export function worth(rule, f, id) {
  if (rule.if && !allFit(f, rule.if)) return 0; if (rule.small && !LIST[id].small.includes(f.monster)) return 0;
  const G = D.gap, gap = rule.flat || f.levelGap == null ? 1 : clamp(1 + f.levelGap * G.perLevel, G.least, G.most); return rule.xp * (D.grade[f.grade] ?? 1) * gap * (rule.times ? +f[rule.times] || 1 : 1);
}
const EARS = {}; for (const id of IDS) for (const r of LIST[id].trains) if (r.on) (EARS[r.on] ||= []).push([id, r]);
/* practice monsters teach nothing */
for (const [name, list] of Object.entries(EARS)) on(name, (f) => { if (f.easy) return; for (const [id, r] of list) train(id, worth(r, f, id)); });
/* once a second: metres walked since the last time. Whoever is in a vehicle isn't walking */
const WALKS = IDS.flatMap((id) => LIST[id].trains.filter((r) => r.metres).map((r) => [id, r.metres])); let last = null;
export function walk({ mode, tooFast }) { const now = S.stats.metres || 0, d = last == null ? 0 : now - last; last = now; if (d > 0 && d < 200 && !tooFast && S.floor.number > 0) for (const [id, m] of WALKS) train(id, d / 100 * (m[mode] || 0)); }

/* ---------- somebody who was already playing: a start in what they've clearly been doing ---------- */
export function meet() {
  const m = mine(); if (m.met) return []; m.met = true; const H = D.headStart, wins = S.stats.won || 0, give = {}; if (wins) { const s = swingNow(), w = IDS.find((id) => LIST[id].swing === s); if (w) give[w] = wins * H.perWin; give.dodge = wins * H.perWin; } if (S.stats.metres > 100) give.pathfinder = S.stats.metres / 100 * H.per100Metres;
  for (const [id, n] of Object.entries(give)) if (LIST[id] && !m.xp[id]) m.xp[id] = Math.round(Math.min(n, H.most)); save(); return Object.keys(give).filter((id) => levelOf(id));
}

/* ---------- in words ---------- */
const pc = (v) => `${Math.round(v * 1000) / 10}%`;
const SAY = { swing: (v) => `+${pc(Object.values(v)[0])} damage with these weapons`, explosives: (v) => `+${pc(v)} damage from things that go off`, small: (v) => `+${pc(v)} damage to small things`, warning: (v) => `+${pc(v)} longer before something that noticed you moves`, sees: (v) => `See doors and Stairwells ${pc(v)} further off`, snackKeep: (v) => `${pc(v)} chance in a fight that a snack isn’t used up` };
export const sayable = (p) => p in SAY;
/* what a skill gives at a level: ['+8% damage with these weapons'] */
export function lines(id, level) { const g = LIST[id].gives, x = (v) => (typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, n]) => [k, n * level])) : v * level); return [...Object.entries(g.effects || {}).map(([e, v]) => ST.words(e, v * level)), ...Object.entries(g.does || {}).map(([p, v]) => SAY[p](x(v)))]; }
