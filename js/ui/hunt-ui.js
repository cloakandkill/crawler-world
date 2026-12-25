/* Being hunted, on screen: the Sneak button with its eye, "?" and "!" over monsters, arrows to whatever is after you
   from off screen, and the first-time hints. Words: content/stealth.js. js/aggro.js decides everything. */
import { el, icon, toast } from './ui.js'; import D from '../../content/stealth.js'; import { S, save, extra } from '../core/save.js'; import { on } from '../core/events.js'; import { AG, after, sneak, deadly, hunted } from '../aggro.js'; import { FL } from '../floor.js'; import { ME } from '../walk.js'; import { sfx, music } from '../audio.js'; import MONSTERS from '../../content/monsters.js';
const W = D.words, LABEL = { hidden: 'Hidden', seen: 'Noticed', warned: 'Back off', hunted: 'Hunted', searching: 'Looking' };
let H = null, was = '', at = 0;
const once = (key, text, seconds = 5) => { const m = extra('aggro', { told: {} }); if (m.told[key]) return false; m.told[key] = Date.now(); save(); toast(text, seconds); return true; };
export function makeHunt({ playing, mood }) {
  const eye = el('i.eye'), label = el('span', {}, 'Sneak'), fill = el('i.fill'), button = el('button.dock', { id: 'sneak', 'aria-pressed': 'false', onclick: () => { if (ME.tooFast) return; sneak(); sfx('tap'); } }, fill, icon('eye'), label);
  H = { button, label, fill, eye, arrows: [0, 1, 2].map(() => el('div.hunter.off', {}, icon('arrow'))), edge: el('div', { id: 'huntEdge' }) }; document.getElementById('hud').prepend(H.edge); document.getElementById('hud').append(button, ...H.arrows);
  on('sneak.on', (f) => { if (!once('sneak' + f.onFoot, f.onFoot ? W.sneakStreet : W.sneakTap)) toast(W.sneakOn, 1.2); }); on('sneak.off', () => { if (!hunted()) toast(W.sneakOff, 1.2); });
  on('monster.noticed', (f) => { sfx(f.does === 'run' ? 'glimpse' : 'alert', f.onFoot ? .6 : 1); if (f.does === 'chase') once('chase' + f.onFoot, f.onFoot ? W.firstStreet : W.firstTap, 6); }); on('monster.warned', () => { sfx('glimpse'); once('warn', W.firstWarn); });
  on('chase.started', (f) => { if (!f.onFoot) music('hunt'); }); on('chase.lost', (f) => { sfx('lostyou'); if (playing()) mood(); if (f.how !== 'room') toast(W.lost, 1.8); });
}
export const follows = (type) => toast(W.follows.replace('{name}', MONSTERS[type].name), 2.6);
/* what goes on a monster's label: [mark, class] */
export function markOf(m) { const s = m.ag?.s, k = m.ag?.seen || 0; if (m.roam) return m.mood === 'come' || m.mood === 'wait' ? ['!', ' wary'] : ['', '']; if (m.practice || !s) return ['', '']; if (s === 'chase' || s === 'wait') return ['!', ' hunting']; if (s === 'alert') return ['!', m.ag.next === 'chase' ? ' alerted' : ' wary']; if (s === 'warn') return ['!', ' wary']; if (s === 'search') return ['?', ' wary']; if (s === 'run') return ['', ' far']; return k > .3 && s === 'look' ? ['?', ' curious'] : ['', '']; }
export const skull = (m) => deadly(m) && !m.practice;
/* a few times a second */
export function huntFrame(now, world, vw, vh) {
  if (!H || now - at < .06) return; at = now; const e = AG.eye, off = !FL.def?.monsters || !(S.guide.met.length || FL.def.number > 1); H.button.classList.toggle('off', off); const text = e.state === 'hidden' && !AG.sneaking ? 'Sneak' : LABEL[e.state], key = text + AG.sneaking + e.state;
  if (key !== was) { was = key; H.label.textContent = text; H.button.className = `dock s-${e.state}${AG.sneaking ? ' on' : ''}${off ? ' off' : ''}`; H.button.setAttribute('aria-pressed', String(AG.sneaking)); H.edge.className = e.state === 'hunted' && ME.mode === 'tap' ? 'on' : ''; } H.fill.style.transform = `scaleY(${e.level.toFixed(2)})`;
  const list = after(); H.arrows.forEach((a, i) => {
    const m = list[i], s = m && world.screen(m.x, 1.5, m.z, vw, vh), show = !!m && !(s.in && s.y > 150 && s.y < vh - 90); a.classList.toggle('off', !show); if (!show) return; const r = Math.atan2(m.x - ME.x, -(m.z - ME.z)) + world.yaw, top = 176, low = 190, cy = (top + vh - low) / 2;
    a.style.transform = `translate(${Math.round(vw / 2 + Math.sin(r) * (vw / 2 - 34))}px, ${Math.round(cy - Math.cos(r) * (vh - top - low) / 2)}px) translate(-50%, -50%) rotate(${r.toFixed(2)}rad)`;
  });
}
