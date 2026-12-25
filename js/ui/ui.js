/* The heads-up display, speech, banners and tags. It shows things; it decides nothing. */
import { el, $, esc, fmt, clamp } from '../util.js'; import { icon, eyeAvatar } from './icons.js'; import { S } from '../core/save.js'; import * as ST from '../core/stats.js'; import SET from '../../content/settings.js'; import LOOT from '../../content/loot-boxes.js'; import GUIDES from '../../content/guides.js'; import SHOWRUNNER from '../../content/showrunner.js'; import { viewers, steady } from '../systems/show.js'; import { sfx } from '../audio.js'; import { guidePic, boxPic, into } from '../view/snap.js';
export const root = document.getElementById('ui'); export const add = (n) => { root.append(n); return n; };
const T = SET.timing;
/* ---------- grit: specks and scratches, painted once ---------- */
export function makeGrit() { const c = document.createElement('canvas'); c.width = c.height = 320; const x = c.getContext('2d'); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,242,210,${Math.random() * .14})`; x.beginPath(); x.arc(Math.random() * 320, Math.random() * 320, Math.random() ** 3 * 2.6 + .3, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,242,210,.05)'; for (let i = 0; i < 12; i++) { x.beginPath(); const a = Math.random() * 320, b = Math.random() * 320; x.moveTo(a, b); x.lineTo(a + Math.random() * 60 - 30, b + Math.random() * 90); x.stroke(); } document.documentElement.style.setProperty('--grit-img', `url(${c.toDataURL()})`); }
/* ---------- heads-up display ---------- */
let H = null;
export function makeHud(act) {
  const dock = (id, ic, name) => el('button.dock', { id: 'd-' + id, onclick: () => { sfx('open'); act(id); } }, icon(ic), el('span', {}, name));
  const eyes = el('div.eyes', {}, [0, 1, 2, 3, 4].map(() => icon('eye'))); H = { lv: el('div.lv', {}, '1'), hp: el('i'), xp: el('i'), hpn: el('span'), live: el('b', {}, '0'), eyes, way: el('div.way', {}, icon('arrow')), gt: el('div.t'), gm: el('div.m'), dayT: el('span') }; H.bar = el('div.bar', {}, H.hp);
  H.me = el('button.card', { id: 'me', onclick: () => act('bag'), 'aria-label': 'Your hero' }, H.lv, el('div.bars', {}, el('div.num', {}, H.hpn), H.bar, el('div.bar.xp', {}, H.xp)));
  H.liveBox = el('button.card', { id: 'live', onclick: () => act('viewers'), 'aria-label': 'Viewer Count' }, el('span.label', {}, 'Live'), H.live, eyes); H.goal = el('button.card', { id: 'goal', onclick: () => act('goal') }, H.way, H.gt, H.gm); H.day = el('div.card', { id: 'day' }, icon('clock'), H.dayT);
  H.bag = dock('bag', 'bag', 'Bag'); H.boxes = dock('boxes', 'box', 'Boxes'); H.menu = dock('menu', 'menu', 'Menu'); H.leave = dock('leave', 'stairs', 'Outside'); H.dock = el('div', { id: 'dock' }, H.bag, H.boxes, el('div.sp'), H.leave, H.menu); H.gps = el('button.btn.small.off', { id: 'gpsback', onclick: () => act('gps') }, icon('walk'), 'Back to me'); H.tags = el('div', { id: 'tags' });
  H.credit = el('div', { id: 'credit' }, SET.map.credit.flatMap(([t, u], i) => [i ? ' · ' : '', el('a', { href: u, target: '_blank', rel: 'noopener' }, t)])); H.box = add(el('div.off', { id: 'hud' }, H.tags, H.me, H.liveBox, H.goal, H.day, H.dock, H.gps, H.credit)); return H;
}
export const hudOn = (v) => H.box.classList.toggle('off', !v); export const hudParts = (o) => { for (const [k, v] of Object.entries(o)) H[k]?.classList.toggle('off', !v); };
const badge = (b, n) => { let s = b.querySelector('.badge'); if (!n) { s?.remove(); return; } if (!s) b.append(s = el('i.badge')); s.textContent = n; };
let shown = 0;
export function hudTick() {
  const L = S.hero.level, hp = Math.ceil(ST.health()), mx = ST.maxHealth(); H.lv.textContent = L; H.hpn.textContent = `${hp} / ${mx}`; H.hp.style.width = hp / mx * 100 + '%'; H.bar.classList.toggle('low', hp / mx < .3); H.xp.style.width = clamp(S.hero.xp / ST.xpNeeded(), 0, 1) * 100 + '%';
  const v = viewers(); shown += (v - shown) * .35; if (Math.abs(v - shown) < 1) shown = v; const t = fmt(shown); if (H.live.textContent !== t) { H.live.textContent = t; H.liveBox.classList.toggle('up', v > shown + 8); } const lit = clamp(Math.ceil((v / Math.max(60, steady() * 2.2)) * 5), 1, 5);[...H.eyes.children].forEach((e, i) => e.classList.toggle('on', i >= 5 - lit)); badge(H.boxes, S.boxes.length); badge(H.bag, S.bag.filter((i) => i.isNew).length);
}
export function setGoal(g) { H.goal.classList.toggle('off', !g); if (!g) return; if (H.gt.textContent !== g.text) H.gt.textContent = g.text; H.gm.textContent = g.metres == null ? '' : g.metres >= 1000 ? (g.metres / 1000).toFixed(1) + ' km' : Math.max(0, Math.round(g.metres / 5) * 5) + ' m'; H.way.classList.toggle('off', g.angle == null); if (g.angle != null) H.way.firstChild.style.transform = `rotate(${g.angle}rad)`; }
export function setDay(t) { H.day.classList.toggle('off', !t); if (t) H.dayT.textContent = t; }
export function glow(name) { for (const [k, n] of Object.entries({ bag: H.bag, boxes: H.boxes, viewers: H.liveBox, menu: H.menu, goal: H.goal })) n.classList.toggle('glow', k === name); }
/* inside a Safe Room some of this is different */
export const inRoom = (v) => root.classList.toggle('inroom', !!v);
export const gpsButton = (v) => H.gps.classList.toggle('off', !v);
/* ---------- tags over things ---------- */
const TAG = new Map();
export function tags(list) { const seen = new Set(); for (const t of list) { seen.add(t.id); let n = TAG.get(t.id); if (!n) { n = el('div.tag'); TAG.set(t.id, n); H.tags.append(n); } const k = t.html + t.cls + t.colour; if (n._k !== k) { n._k = k; n.className = 'tag ' + (t.cls || ''); n.replaceChildren(...t.html); if (t.colour) n.style.setProperty('--tc', t.colour); } n.style.transform = `translate(${Math.round(t.x)}px, ${Math.round(t.y)}px) translate(-50%, -100%)`; } for (const [id, n] of TAG) if (!seen.has(id)) { n.remove(); TAG.delete(id); } }
/* ---------- speech: the Showrunner and the guide share one box, one at a time ---------- */
let sp = null, line = Promise.resolve(), spToken = 0;
function bubble(cls, who, face, text) { sp?.remove(); sp = add(el('div' + cls, { id: 'speech', role: 'status' }, el('div.face', {}, face), el('div.label.who', {}, who), el('div.txt', {}, text))); return sp; }
/* a remark; goes away by itself. A guide's box always wins over a remark */
export function remark(text, seconds = Math.max(T.lineSeconds, text.length * .058)) { if (sp?.classList.contains('guide') || document.querySelector('.sheet, #boxshow, #fight, #floorcard')) return Promise.resolve(); const my = ++spToken, b = bubble('', SHOWRUNNER.name, eyeAvatar(), text); return new Promise((ok) => { const end = () => { if (sp === b) { b.remove(); sp = null; } ok(); }; b.onclick = end; setTimeout(() => my === spToken ? end() : ok(), seconds * 1000); }); }
/* the guide: next = label of the button (null while it waits for you to do something) */
/* choices: [[label, value], ...] instead of Next; the answer is the value */
export function guideSay(id, text, { next = 'Next', skip, choices } = {}) { ++spToken; const G = GUIDES[id], img = el('img', { alt: G.short }); into(img, guidePic(id)); const b = bubble('.guide', G.short, img, text); if (choices) return new Promise((ok) => b.append(el('div.acts.choices', {}, choices.map(([l, v], i) => el('button.btn.small', { onclick: () => { sfx('tap'); if (sp === b) { b.remove(); sp = null; } ok(v); } }, l))))); return new Promise((ok) => { const a = el('div.acts'); if (skip) a.append(el('button.link', { onclick: () => { close(); ok('skip'); } }, 'Skip')); if (next) a.append(el('button.btn.small', { onclick: () => { sfx('tap'); close(); ok('next'); } }, next)); if (a.children.length) b.append(a); const close = () => { if (sp === b) { b.remove(); sp = null; } }; if (!next) { b.onclick = (e) => { if (e.target.closest('button')) return; b.classList.toggle('min'); }; ok('shown'); } }); }
/* anybody else with a face: a hob, one day a shopkeeper. Goes away by itself or with a tap */
export function personSay({ name, pic, text, colour, seconds = 5 }) { const my = ++spToken, b = bubble('.person', name, into(el('img', { alt: '' }), pic), text); if (colour) b.style.setProperty('--sc', colour); return new Promise((ok) => { const end = () => { if (sp === b) { b.remove(); sp = null; } ok(); }; b.onclick = end; setTimeout(() => (my === spToken ? end() : ok()), seconds * 1000); }); }
export function hush() { ++spToken; sp?.remove(); sp = null; }
export const guideUp = () => !!sp?.classList.contains('guide');
/* ---------- banners, one after another ---------- */
const BQ = []; let busy = false, holds = [], hold = () => holds.some((f) => f()); export const holdBanners = (fn) => { holds.push(fn); };
export function banner(b) { BQ.push(b); pump(); }
export async function pump() { if (busy || !BQ.length) return; if (hold()) { setTimeout(pump, 400); return; } busy = true; const b = BQ.shift(); sfx(b.level ? 'level' : 'achievement'); const prize = b.box ? el('div.prize', { style: `--pc:${LOOT.tiers[b.box[1]].colour}` }, into(el('img', { alt: '' }), boxPic(b.box[1])), el('span', {}, `${LOOT.tiers[b.box[1]].name} ${LOOT.boxes[b.box[0]].name}`, el('small', {}, root.classList.contains('inroom') ? 'Open it on the bench' : 'Opens in a Safe Room'))) : null, n = add(el('div' + (b.level ? '.level' : ''), { id: 'banner', role: 'status' }, el('div.burst'), el('div.in', {}, el('div.kick', {}, b.kick || 'New achievement!'), el('div.title', {}, b.name), el('p', {}, b.say || b.about || ''), prize))); await new Promise((ok) => { n.onclick = ok; setTimeout(ok, T.bannerSeconds * 1000); }); n.classList.add('out'); setTimeout(() => n.remove(), 260); busy = false; setTimeout(pump, 300); }
let tn = null, tt = 0; export function toast(text, s = 2.4) { tn?.remove(); clearTimeout(tt); tn = add(el('div', { id: 'toast', role: 'status' }, text)); tt = setTimeout(() => { tn?.remove(); tn = null; }, s * 1000); }
/* the poster wipe between screens. await cut(() => switch things) */
export const cutting = () => !!document.querySelector('.cut.in, #boxshow, #fight');
export async function cut(fn) { sfx('cut'); const c = add(el('div.cut')); c.offsetWidth; c.classList.add('in'); await new Promise((r) => setTimeout(r, 270)); await fn(); c.classList.remove('in'); c.classList.add('out'); setTimeout(() => c.remove(), 320); }
/* a full screen. returns { node, close }; onclose runs once */
export function sheet({ title, body, foot, onclose, cls = '', back = 'Close' }) { const f = el('div.foot', {}, foot || null), n = el('div.sheet' + cls, {}, title ? el('h1.title', { style: `--n:${Math.max(...title.split(' ').map((w) => w.length))}` }, title) : null, body, f); let done = false; const close = () => { if (done) return; done = true; sfx('close'); n.remove(); onclose?.(); pump(); }; if (back) f.append(el('button.btn.plain', { onclick: close }, back)); hush(); add(n); return { node: n, close }; }
export const anyOpen = () => !!document.querySelector('.sheet, #boxshow, #fight, #floorcard, #fast, #sx:not(.off), #authScreen');
/* the big floor card: number and name */
export async function floorCard(number, name, seconds = 2.6) { const c = add(el('div', { id: 'floorcard' }, el('div.label', {}, 'Floor'), el('div.title.big', {}, String(number)), el('div.title', { style: 'font-size:min(13vw,64px);color:var(--ink-bone)' }, name))); sfx('slam'); await new Promise((r) => { c.onclick = r; setTimeout(r, seconds * 1000); }); c.classList.add('out'); setTimeout(() => c.remove(), 520); }
export { el, icon, eyeAvatar };
