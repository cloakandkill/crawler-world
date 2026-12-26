/* The show: Viewer Count, achievements and the Showrunner's remarks. All three only listen to events.
   Data: content/viewers.js, content/achievements.js, content/showrunner.js */
import VIEW from '../../content/viewers.js'; import ACH from '../../content/achievements.js'; import LINES from '../../content/showrunner.js'; import MONSTERS from '../../content/monsters.js'; import SET from '../../content/settings.js';
import { S, save } from '../core/save.js'; import * as ST from '../core/stats.js'; import { on, emit } from '../core/events.js'; import { giveBox } from './loot.js'; import { fx } from './gifts.js'; import { today, patronGot } from './days.js'; import { allFit, pick, fmt } from '../util.js';
export const steady = () => VIEW.start + VIEW.perLevel * (S.hero.level - 1) + VIEW.perAchievement * Object.keys(S.achievements).length + (S.viewers.fans || 0) + Math.min(VIEW.followers.watchingMost, followers() * VIEW.followers.watching);   // fans: friends' favourites and the guild's studio, set by js/social
export const viewers = () => Math.max(3, Math.round(steady() + S.viewers.hype));
/* excitement for one event */
export function thrill(name, f) { const E = VIEW.excitement[name]; if (!E) return 0; let v = E.base || 0; if (name === 'fight.won') { if (f.myHealth <= 15) v += E.closeFight; if (f.levelGap >= 3) v += E.wayAboveLevel; if (f.weapon === 'bare_hands' && f.ownsWeapon) v += E.bareHanded; if (f.hitsTaken === 0 && f.turns >= 3) v += E.untouched; if (f.easy) v = 25; else v *= ST.worthIt(f.level + f.levelGap); } return v; }
export function startShow({ say, banner }) {
  on('*', (f, name) => {
    let v = thrill(name, f); if (v > 0) v *= (1 + ST.effect('viewers')) * fx().viewers * (f.fell ? 1 : today().viewers); if (v) { const r = S.viewers.recent[name + (f.monster || '')], now = Date.now(), k = r && now - r.at < 6e5 ? r.k * VIEW.repeatFactor : 1; S.viewers.recent[name + (f.monster || '')] = { at: now, k }; v *= Math.max(.15, v < 0 ? 1 : k); S.viewers.hype = Math.max(-steady() * .5, S.viewers.hype + v); emit('viewers.changed', { by: Math.round(v), viewers: viewers() }); }
    S.counts[name] = (S.counts[name] || 0) + 1;
    for (const a of ACH) { if (S.achievements[a.id] || a.when !== name || !allFit(f, a.if)) continue; const key = 'a:' + a.id, n = (S.counts[key] = (S.counts[key] || 0) + 1); if (n < (a.count || 1)) continue; S.achievements[a.id] = Date.now(); save(); banner(a); emit('achievement.earned', { id: a.id, name: a.name }); if (a.box) giveBox(a.box, a.name); }
    const now = viewers(); if (now > S.viewers.best) S.viewers.best = now; while (S.floor.number > 0 && VIEW.patronBoxAt[S.floor.patron] && now >= VIEW.patronBoxAt[S.floor.patron][0]) { const [mark, tier] = VIEW.patronBoxAt[S.floor.patron++]; patronGot(S.floor.patron); emit('viewers.mark', { viewers: fmt(mark), mark }); giveBox(['patron', tier], `${fmt(mark)} viewers`); }
    remark(name, f, say);
  });
}
/* ---------- followers: they stay. S.viewers.followers, with the part of the next one after the point ---------- */
const FO = VIEW.followers;
export function followers() { const V = S.viewers; if (V.followers == null) { V.followers = Math.round((S.stats?.won || 0) * FO.already.perWin + (V.best || 0) * FO.already.best); V.fmark = FO.marks.filter(([n]) => n <= V.followers).length; } return Math.floor(V.followers); }
export const nextMark = () => FO.marks[S.viewers.fmark || 0] || null;
export function follow(n) {
  const was = followers(), V = S.viewers; V.followers = Math.max(0, V.followers + n); const now = followers(); if (now === was) return 0;
  for (let m; (m = FO.marks[V.fmark || 0]) && now >= m[0];) { V.fmark = (V.fmark || 0) + 1; save(); emit('followers.mark', { mark: m[0], followers: fmt(m[0]), line: m[2], box: !!m[1] }); if (m[1]) giveBox(m[1], `${fmt(m[0])} followers`); } return now - was;
}
export function showTick(dt) { if (S.floor.number > 0 && S.viewers.hype > 0) follow(S.viewers.hype * FO.perMinute * dt / 60); S.viewers.hype *= .5 ** (dt / 60 / VIEW.halfLifeMinutes); }
const last = {}; let quietUntil = 0;
export const hush = (s) => { quietUntil = Math.max(quietUntil, performance.now() + s * 1000); };
function remark(name, f, say) {
  const L = LINES[name]; if (!L || !L.chance || (Math.random() > L.chance && L.chance < 1)) return; if (L.chance < 1 && performance.now() < quietUntil) return; const fit = L.lines.filter((l) => allFit(f, l.if) && l.say && !(l.once && S.counts['line:' + l.say])), special = fit.filter((l) => l.if); let from = special.length && Math.random() < .75 ? special : fit; if (from.length > 1) from = from.filter((l) => l.say !== last[name]); const l = pick(from); if (!l) return; last[name] = l.say; if (l.once) S.counts['line:' + l.say] = 1; hush(L.chance < 1 ? 9 : 4);
  say(l.say.replace(/\{(\w+)\}/g, (_, k) => (k === 'monster' ? MONSTERS[f.monster]?.name.replace(/^The /, '') : f[k]) ?? ''), name);
}
export const achievementList = () => ACH.map((a) => ({ ...a, got: S.achievements[a.id] || 0, n: Math.min(a.count || 1, S.counts['a:' + a.id] || 0) }));
