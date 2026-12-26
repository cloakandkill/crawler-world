/* Mini-bosses that won't stand still: they walk your streets, and come over when they see you.
     { use: 'roamers', list: ['gerbil_wheel'], ring: [90, 230], speed: 6, sees: 75, waits: 40, backAfterMinutes: 25 }
   list    who. Each one walks by itself, at its own `level` from content/monsters.js
   ring    never turns up closer to you than the first number (metres) · speed  metres a second
   sees    closer than this it stops what it's doing and comes to you, so nobody has to run after it
   waits   seconds it stands in front of you before it gets bored and wanders off for a while
   backAfterMinutes   how long it stays away once beaten (minutes on the clock) */
import MONSTERS from '../../content/monsters.js'; import { FL } from '../floor.js'; import { ME } from '../walk.js'; import { WM } from '../map/worldmap.js'; import { findWay as routeTo } from '../map/way.js'; import { S, save } from '../core/save.js'; import { emit } from '../core/events.js'; import { dist, hash32, prng } from '../util.js'; import { onStreet } from '../map/path.js'; import { STREET } from '../streets.js';
const GONE = 420, STOP = 13, SULK = 90, LATM = 110850;
/* its round: every part of town (AREA metres) has one of each, and where it's heading right now follows from the clock, so
   everybody nearby sees it in about the same place. ahead = 1: the corner after this one. [x, z] on a street, or null */
const AREA = 480, LEG = 75e3;
export function beat(type, ahead = 0, lat = ME.lat, lon = ME.lon, now = Date.now()) {
  const i = Math.floor(lat * LATM / AREA), lm = 111320 * Math.cos((i + .5) * AREA / LATM * Math.PI / 180), j = Math.floor(lon * lm / AREA), r = prng(hash32(`round:${FL.def.number}:${type}:${i}:${j}:${Math.floor(now / LEG) + ahead}`)), at = WM.at((i + .12 + .76 * r()) * AREA / LATM, (j + .12 + .76 * r()) * AREA / lm), s = onStreet(at.x, at.z, 150); return s ? [s.x, s.z] : null;
}
export default {
  start(g, o) { o.told = {}; S.roamed ||= {}; },
  tick(g, o) {
    if (g.busy() || !g.playing()) return; const ring = o.ring || [90, 230];
    for (const type of o.list) {
      let m = FL.monsters.find((q) => q.roam && q.type === type); const M = MONSTERS[type];
      if (m && dist(m.x, m.z, ME.x, ME.z) > GONE) { g.world.drop(m.id); FL.monsters.splice(FL.monsters.indexOf(m), 1); m = null; }
      if (!m) { if (Date.now() - (S.roamed[type] || 0) < (o.backAfterMinutes ?? 25) * 6e4 || WM.readiness(ME.x, ME.z) < .4) continue; const p = beat(type); if (!p || calm(p[0], p[1]) || dist(p[0], p[1], ME.x, ME.z) < Math.min(60, ring[0]) || dist(p[0], p[1], ME.x, ME.z) > GONE - 20) continue; m = { id: 'roam:' + type, type, level: M.level, boss: true, roam: true, x: p[0], z: p[1], born: g.time, mood: 'walk', bored: 0 }; FL.monsters.push(m); }
      const d = dist(m.x, m.z, ME.x, ME.z), safe = calm(ME.x, ME.z);
      if (d < 120 && !o.told[type]) { o.told[type] = true; emit('boss.near', { monster: type, tier: M.tier, levelGap: m.level - S.hero.level, roams: true }); }
      if (m.mood === 'walk' && d < (o.sees ?? 75) && g.time > m.bored && !safe) { m.mood = 'come'; emit('roamer.saw', { monster: type }); }
      if (m.mood === 'come' && (safe || d > (o.sees ?? 75) * 1.6)) { m.mood = 'walk'; m.route = null; }
      if (m.mood === 'wait' && (g.time > m.until || d > 45)) { m.mood = 'walk'; m.route = null; m.bored = g.time + SULK; }
      if (m.mood === 'come') { if (d < STOP + 2) { m.mood = 'wait'; m.until = g.time + (o.waits ?? 40); m.route = null; } else m.route = routeTo(m.x, m.z, ME.x, ME.z); }
      else if (m.mood === 'walk' && !m.route?.length) { const p = beat(type, 1); if (p && dist(m.x, m.z, p[0], p[1]) > 12) m.route = routeTo(m.x, m.z, p[0], p[1]); }
    }
  },
  draw(g, o, dt) {
    if (g.busy() || ME.tooFast) return; for (const m of FL.monsters) {
      if (!m.roam || !o.list.includes(m.type)) continue; m.moving = false; let left = (m.mood !== 'come' ? o.speed ?? 6 : ME.mode === 'gps' ? STREET.speed : (o.speed ?? 6) * 1.5) * dt;   /* coming up to somebody who's really walking: at a stroll */ if (m.mood === 'come' && dist(m.x, m.z, ME.x, ME.z) < STOP) left = 0;
      while (left > 0 && m.route?.length) { const [x, z] = m.route[0], d = dist(m.x, m.z, x, z); if (d > .01) m.face = Math.atan2(x - m.x, z - m.z); if (d <= left) { m.x = x; m.z = z; m.route.shift(); left -= d; } else { m.x += (x - m.x) / d * left; m.z += (z - m.z) / d * left; left = 0; } m.moving = true; }
      if (!m.moving) m.face = Math.atan2(ME.x - m.x, ME.z - m.z);
    }
  },
  event(g, o, name, f) { if (name === 'boss.beaten' && f.roams && o.list.includes(f.monster)) { S.roamed[f.monster] = Date.now(); save(); } },
};
/* inside a settlement nothing hunts */
export const calm = (x, z) => (FL.quiet || []).some((q) => dist(q.x, q.z, x, z) < q.r);
