/* Friends, party and guild members who share where they are, as people on the map. Tap a name for their page.
   Where they stand comes from js/social/near.js: usually a made-up spot inside a rough square. */
import * as SOC from './index.js'; import { WM, S as U } from '../map/worldmap.js'; import { ME } from '../walk.js'; import { S } from '../core/save.js'; import { lookIn, wornIn, oddIn } from './host.js'; import { Odd } from '../view/oddities.js'; import { makeHero } from '../view/hero.js'; import { playAnim } from '../view/models.js'; import { anyOpen } from '../ui/ui.js'; import { dist, hash32, el } from '../util.js'; import SET from '../../content/settings.js'; import { TEXT } from '../../content/social-text.js';
const FAR = SET.map.loadMetres * .8, people = new Map();
export const shown = () => [...people.values()].map(({ uid, name, exact, x, z }) => ({ uid, name, exact, x, z }));
export function startMap(game) {
  const { g } = game, tags = el('div', { id: 'peopleTags' }); document.getElementById('tags').after(tags);
  const drop = (p) => { p.odd.end(); g.world.things.remove(p.o); p.tag.remove(); people.delete(p.uid); }; let drawing = false;
  ME.onShift.push(() => setTimeout(tick)); setInterval(tick, 1000);
  function tick() {
    const seen = new Set(); if (WM.F && S.sceneDone && g.free) for (const m of SOC.mapPeople()) {
      const { x, z } = WM.at(m.lat, m.lon); if (dist(x, z, ME.x, ME.z) > FAR) continue; const look = JSON.stringify(m.look || 0); seen.add(m.uid); let p = people.get(m.uid);
      if (p && p.look !== look) { drop(p); p = null; } if (!p) { let o; try { o = makeHero(lookIn(m.look), wornIn(m.look)); } catch (e) { o = makeHero(lookIn(null)); } o.rotation.y = hash32(m.uid) % 6; playAnim(o, 'Idle'); g.world.things.add(o); p = { uid: m.uid, look, o, ids: oddIn(m.look), odd: new Odd({ scene: g.world.things, fx: g.world.fx }), tag: el('button.tag.place.person', { onclick: () => SOC.openPerson(m.uid) }) }; tags.append(p.tag); people.set(m.uid, p); }
      Object.assign(p, { x, z, name: m.name, exact: m.exact }); p.o.position.set(x * U, 0, z * U); const key = m.name + m.level + m.exact; if (p.key !== key) { p.key = key; p.tag.replaceChildren(el('b', {}, String(m.level)), m.exact ? m.name : TEXT['near.about'].replace('{name}', m.name)); }
    }
    for (const p of [...people.values()]) if (!seen.has(p.uid)) drop(p); if (people.size && !drawing) { drawing = true; requestAnimationFrame(draw); }
  }
  let last = 0;
  function draw(now) { if (!people.size) { drawing = false; return; } requestAnimationFrame(draw); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; if (game.view() === 'map') for (const p of people.values()) { p.odd.show(p.o, p.ids); p.odd.tick(dt); } const hide = game.view() !== 'map' || g.covered || !g.free || anyOpen(); for (const p of people.values()) { const s = hide ? null : g.world.screen(p.x, 3.1, p.z, innerWidth, innerHeight), on = !!s?.in; p.tag.classList.toggle('off', !on); if (on) p.tag.style.transform = `translate(${Math.round(s.x)}px, ${Math.round(Math.max(s.y, 186))}px) translate(-50%, -100%)`; } }
}
