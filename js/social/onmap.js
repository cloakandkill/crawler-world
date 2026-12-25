/* Friends, party and guild members who share where they are, as people on the map. Tap a name for their page.
   Where they stand comes from js/social/near.js: usually a made-up spot inside a rough square. Party members
   close by (js/social/mates.js) stand on their exact spot and walk: along the route they tapped, at the same speed. */
import * as SOC from './index.js'; import { WM, S as U } from '../map/worldmap.js'; import { ME } from '../walk.js'; import { S } from '../core/save.js'; import { lookIn, wornIn, oddIn } from './host.js'; import { Odd } from '../view/oddities.js'; import { makeHero, dropHero } from '../view/hero.js'; import { playAnim } from '../view/models.js'; import { anyOpen } from '../ui/ui.js'; import { clamp, dist, hash32, el } from '../util.js'; import SET from '../../content/settings.js'; import { TEXT } from '../../content/social-text.js';
const FAR = SET.map.loadMetres * .8, people = new Map();
export const shown = () => [...people.values()].map(({ uid, name, exact, x, z }) => ({ uid, name, exact, x, z }));
export function startMap(game) {
  const { g } = game, tags = el('div', { id: 'peopleTags' }); document.getElementById('tags').after(tags);
  const drop = (p) => { p.odd.end(); g.world.things.remove(p.o); dropHero(p.o); p.tag.remove(); people.delete(p.uid); }; let drawing = false;
  ME.onShift.push(() => setTimeout(tick)); setInterval(tick, 1000);
  function tick() {
    const seen = new Set(); if (WM.F && S.sceneDone && g.free) for (const m of SOC.mapPeople()) {
      const { x, z } = WM.at(m.lat, m.lon); if (dist(x, z, ME.x, ME.z) > FAR) continue; const look = JSON.stringify(m.look || 0); seen.add(m.uid); let p = people.get(m.uid);
      if (p && p.look !== look) { drop(p); p = null; } if (!p) { let o; try { o = makeHero(lookIn(m.look), wornIn(m.look), { detail: 'far' }); } catch (e) { o = makeHero(lookIn(null), {}, { detail: 'far' }); } o.rotation.y = hash32(m.uid) % 6; playAnim(o, 'Idle'); g.world.things.add(o); p = { uid: m.uid, look, o, ids: oddIn(m.look), odd: new Odd({ scene: g.world.things, fx: g.world.fx }), tag: el('button.tag.place.person', { onclick: () => SOC.openPerson(m.uid) }) }; tags.append(p.tag); people.set(m.uid, p); }
      Object.assign(p, { name: m.name, exact: m.exact }); if (m.mate) news(p, m); else { p.way = null; Object.assign(p, { x, z }); p.o.position.set(x * U, 0, z * U); playAnim(p.o, 'Idle'); } const key = m.name + m.level + m.exact; if (p.key !== key) { p.key = key; p.tag.replaceChildren(el('b', {}, String(m.level)), m.exact ? m.name : TEXT['near.about'].replace('{name}', m.name)); }
    }
    for (const p of [...people.values()]) if (!seen.has(p.uid)) drop(p); if (people.size && !drawing) { drawing = true; requestAnimationFrame(draw); }
  }
  /* a party member's news: where they are now and where they're walking. Kept as places, so a map that hops doesn't matter */
  function news(p, m) {
    if (p.way && p.key2 === m.key) return; p.key2 = m.key; const to = [{ lat: m.lat, lon: m.lon }, ...m.way], a = p.way && WM.at(p.lat, p.lon), b = WM.at(m.lat, m.lon), gap = a ? dist(a.x, a.z, b.x, b.z) : 1e9;
    if (gap > 160) { p.lat = m.lat; p.lon = m.lon; to.shift(); } else if (m.way.length && gap < 60) to.shift();   // a little behind: straight on to the next corner
    p.way = to; p.late = m.way.length && gap < 160 ? gap : 0; p.speed = m.way.length ? SET.walk.tapSpeed : clamp((gap < 160 ? gap : 0) / 4, 1.4, SET.walk.tapSpeed * 1.3);
  }
  function step(p, dt) {
    const hurry = Math.min(p.late || 0, p.speed * .4 * dt); p.late -= hurry; let left = p.speed * dt + hurry, moving = false, { x, z } = WM.at(p.lat, p.lon); while (left > 0 && p.way.length) { const q = WM.at(p.way[0].lat, p.way[0].lon), d = dist(x, z, q.x, q.z); if (d > .3) { p.turn = Math.atan2(q.x - x, q.z - z); moving = true; } if (d <= left) { x = q.x; z = q.z; left -= d; p.way.shift(); } else { x += (q.x - x) / d * left; z += (q.z - z) / d * left; left = 0; } }
    const g = WM.toGeo(x, z); p.lat = g.lat; p.lon = g.lon; const d = dist(x, z, ME.x, ME.z); if (d < 4) { const a = d > .4 ? Math.atan2(x - ME.x, z - ME.z) : hash32(p.uid) % 6; x = ME.x + Math.sin(a) * 4; z = ME.z + Math.cos(a) * 4; }   // beside you, never on top of you
    p.x = x; p.z = z; p.o.position.set(x * U, 0, z * U); if (p.turn != null) p.o.rotation.y += Math.atan2(Math.sin(p.turn - p.o.rotation.y), Math.cos(p.turn - p.o.rotation.y)) * Math.min(1, dt * 9); p.still = moving ? 0 : (p.still || 0) + dt; playAnim(p.o, p.still < .25 ? 'Walk' : 'Idle', { timeScale: p.still < .25 ? clamp(p.speed / 14, .8, 2.1) : 1 });
  }
  let last = 0;
  function draw(t) { if (!people.size) { drawing = false; return; } requestAnimationFrame(draw); const dt = clamp((t - last) / 1000, 0, .25); last = t; if (WM.F) for (const p of people.values()) if (p.way) step(p, dt); if (game.view() === 'map') for (const p of people.values()) { p.odd.show(p.o, p.ids); p.odd.tick(dt, { moving: !!p.way && p.still < .25 }); } const hide = game.view() !== 'map' || g.covered || !g.free || anyOpen(); for (const p of people.values()) { const s = hide ? null : g.world.screen(p.x, 3.1, p.z, innerWidth, innerHeight), on = !!s?.in; p.tag.classList.toggle('off', !on); if (on) p.tag.style.transform = `translate(${Math.round(s.x)}px, ${Math.round(Math.max(s.y, 186))}px) translate(-50%, -100%)`; } }
}
