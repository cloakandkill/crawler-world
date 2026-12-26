/* Neighbourhood and borough bosses with a corner of their own, out in the streets.
     { use: 'bosses', everyMetres: 420, list: ['fly_tipper', 'gaffer_sprocket'], backAfterHours: 20 }
   One stands about every so many metres, always at the same spot (chosen like a Safe Room's: never
   on a road). The list decides who; which one is where is the same for every player. Beat one and the
   corner stays empty for a while. A second block with other numbers adds rarer, bigger ones. */
import MONSTERS from '../../content/monsters.js'; import { FL, girth } from '../floor.js'; import { ME } from '../walk.js'; import { WM } from '../map/worldmap.js'; import { around } from '../map/places.js'; import THINGS from '../../content/map-things.js'; import { S, save } from '../core/save.js'; import { emit } from '../core/events.js'; import { dist, hash32 } from '../util.js';
const SEEN = 420, NEAR = 120;
/* which boss of the list stands on a corner, how long until it's back (ms, 0 = it's there), and how much room the biggest needs. The Map screen asks too */
export const whoIs = (o, key) => o.list[hash32(key + ':' + FL.def.number) % o.list.length];
export const backIn = (o, key) => Math.max(0, (S.lairs?.[key] || 0) + (o.backAfterHours ?? 20) * 36e5 - Date.now());
export const roomFor = (o) => Math.max(...o.list.map(girth));
export default {
  start(g, o) { o.kind = 'boss-' + o.list[0]; o.told = {}; S.lairs ||= {}; },
  tick(g, o) {
    if (g.busy() || !g.playing()) return; const { list } = around(o.kind, o.everyMetres, ME.lat, ME.lon, SEEN, FL.def.number, roomFor(o)), here = new Set();
    for (const p of list) {
      if (backIn(o, p.key)) continue; const at = WM.at(p.lat, p.lon); if (FL.places.some((q) => dist(q.x, q.z, at.x, at.z) < 45) || FL.monsters.some((q) => q.lair && q.lair !== p.key && dist(q.x, q.z, at.x, at.z) < 60)) continue;
      here.add(p.key); let m = FL.monsters.find((q) => q.lair === p.key); if (!m) { const type = whoIs(o, p.key); FL.monsters.push(m = { id: 'lair:' + p.key, type, level: MONSTERS[type].level, boss: true, lair: p.key, kind: o.kind, k: THINGS.boss.shrink[p.size] || 1, x: at.x, z: at.z, born: g.time }); }
      if (!m.away) { m.x = at.x; m.z = at.z; } m.hx = at.x; m.hz = at.z; if (dist(at.x, at.z, ME.x, ME.z) < NEAR && !o.told[p.key]) { o.told[p.key] = true; emit('boss.near', { monster: m.type, tier: MONSTERS[m.type].tier, levelGap: m.level - S.hero.level }); }
    }
    for (const m of FL.monsters.filter((q) => q.lair && q.kind === o.kind && !here.has(q.lair))) { g.world.drop(m.id); FL.monsters.splice(FL.monsters.indexOf(m), 1); }
  },
  event(g, o, name, f) { if (name === 'boss.beaten' && f.lair?.startsWith(o.kind + ':')) { S.lairs[f.lair] = Date.now(); save(); } },
};
