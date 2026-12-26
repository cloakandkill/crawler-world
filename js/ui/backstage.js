/* =====================================================================
   BACKSTAGE: the screen behind the curtain in every Safe Room, and the
   run through the corridor.             guide: docs/PARTY-TELEPORT.md
   Words, doors and seconds: content/backstage.js · what a visit is:
   js/systems/trip.js · going there and back: jump() and goHome() in
   js/game.js
   ===================================================================== */
import SET from '../../content/backstage.js'; import { el, icon, sheet, add, toast, eyeAvatar } from './ui.js'; import { choice } from './screens.js'; import { snap, into } from '../view/snap.js'; import { makeHero } from '../view/hero.js'; import { sfx } from '../audio.js'; import { LINK, trip, text, mayVisit } from '../systems/trip.js'; import { pick, wait, hash32 } from '../util.js';
let G = null; export const useGame = (g) => { G = g; };
const why = (m) => m.state === 'shut' ? text('shut') : m.state === 'visiting' ? text('visiting', { at: m.at }) : { deeper: text('deeper', { n: m.floor }), other: text('otherFloor', { n: m.floor }) }[mayVisit(m.floor)] || (m.state === 'noroom' ? text('noroom') : '');
const face = (m) => into(el('img', { alt: '', width: 52, height: 52 }), snap('mate:' + hash32(JSON.stringify(m.look || 0)), () => makeHero(LINK.look ? LINK.look(m.look) : m.look, LINK.worn ? LINK.worn(m.look) : {}), { yaw: .25, face: true, zoom: .8 }));
export function open() {
  const T = trip(), rows = el('div.rows', { style: 'gap:10px' }); let shown = '', timer = 0;
  const go = async (m, b) => { if (b.disabled) return; b.disabled = true; const now = await LINK.door(m.uid); if (!now || !['yes', 'visit'].includes(mayVisit(now.floor))) { b.disabled = false; toast(text('gone', { name: m.name }), 3); return draw(); } s.close(); G.jump(now); };
  const draw = () => {
    const list = SET.on && LINK.on && LINK.party() ? LINK.list().filter((m) => m.uid !== T?.host) : null, key = JSON.stringify([list, LINK.on, LINK.party()]); if (key === shown) return; shown = key;
    rows.replaceChildren(...(!LINK.on ? [el('div.panel', {}, text('offline'))] : !list ? [el('div.panel', {}, text('noParty')), el('button.btn', { style: 'justify-self:start', onclick: () => { s.close(); LINK.open(); } }, text('noPartyButton'))] : list.map((m) => {
      const no = why(m), other = !no && mayVisit(m.floor) === 'visit', b = no ? null : el('button.btn.small', { onclick: () => go(m, b), 'aria-label': `${text('go')}: ${m.name}` }, text('go'));
      return el('div.row' + (no ? '.no' : '.mate'), { 'data-mate': m.uid }, face(m), el('div.g', {}, el('div.head', {}, m.name), el('small', {}, no || text('on', { level: m.level, floor: m.floor })), other ? el('small', { style: 'display:block;color:var(--loud)' }, text('visitFloor', { n: m.floor })) : null), b);
    })));
  };
  const home = T ? el('button.row', { id: 'bshome', onclick: () => { s.close(); G.goHome(); } }, icon('door'), el('div.g', {}, el('div.head', {}, text('home')), el('small', {}, `${text('away', { name: T.name })}. ${text('homeNote')}`))) : null;
  const s = sheet({ title: text('title'), body: el('div.rows', { style: 'gap:14px' }, el('p', {}, text('about')), home, rows, el('p.dim', { style: 'font-size:15px' }, text('seen'))), onclose: () => clearInterval(timer) }); draw(); timer = setInterval(draw, 1000); return s;
}
export const askHome = () => choice({ title: text('homeAsk'), text: text('homeText', { name: trip()?.name }), yes: text('home'), no: text('homeStay'), onYes: () => G.goHome() });
/* the corridor covers everything while work() swaps the world behind it */
export async function corridor(way, work) {
  const doors = [...SET.doors].sort(() => Math.random() - .5), n = 12, box = el('div.run'); for (let i = 0; i < n; i++) box.append(el('div.wing' + (i % 2 ? '.right' : ''), { style: `--i:${i};--dc:var(--ink-${['red', 'cyan', 'violet', 'amber', 'pink', 'green'][i % 6]},var(--loud))` }, el('span', {}, doors[i % doors.length])));
  const c = add(el('div', { id: 'corridor', role: 'status', style: `--s:${SET.sceneSeconds}s` }, el('div.hall' + (way === 'home' ? '.back' : ''), {}, el('div.ground'), box, el('div.far')), el('div.air', {}, 'On air'), el('div.line', {}, eyeAvatar(), el('p', {}, pick(way === 'home' ? SET.returning : SET.going)))));
  sfx('cut'); let skip = null; const tapped = new Promise((r) => { skip = r; }); c.onclick = skip; const least = Promise.race([wait(SET.sceneSeconds), wait(.6).then(() => tapped)]);
  await wait(.34); try { await work(); } finally { await least; sfx('door'); c.classList.add('out'); setTimeout(() => c.remove(), 420); }
}
