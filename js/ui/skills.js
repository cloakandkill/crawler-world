/* The Skills screen, and saying it when one goes up. Words and numbers: content/skills.js · what they do: js/systems/skills.js
   guide: docs/SKILLS.md · to look at it without playing: skills.html */
import D from '../../content/skills.js'; import { el, icon, sheet, toast, banner } from './ui.js'; import { STATS_PANELS } from './stats.js'; import * as K from '../systems/skills.js'; import { sfx } from '../audio.js'; import { ME } from '../walk.js';
const ink = (c) => `var(--ink-${c})`, words = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
let open = null;
function row(id) {
  const k = K.LIST[id], l = K.levelOf(id), most = K.mostOf(id), isOpen = open === id, next = D.gifts.find((n) => n > l), now = K.lines(id, l);
  const head = el('button.t', { 'aria-expanded': isOpen, onclick: () => { sfx('tap'); open = isOpen ? null : id; draw(); } }, icon(k.icon), el('div.g', {}, el('div.head', {}, k.name), el('div.bar', { role: 'img', 'aria-label': `${Math.round(K.progress(id) * 100)}% to the next level` }, el('i', { style: `width:${K.progress(id) * 100}%` })), el('small', {}, l >= most ? 'As good as it gets' : now.join(' · '))), el('b', {}, String(l)));
  if (!isOpen) return el('div.skill', { style: `--sc:${ink(k.ink)}` }, head);
  return el('div.skill.open', { style: `--sc:${ink(k.ink)}` }, head, el('p', {}, k.about), el('p.how', {}, icon('up'), el('span', {}, k.how)), el('ul', {}, D.gifts.map((n) => el('li' + (l >= n ? '.got' : ''), {}, el('b', {}, String(n)), el('div', {}, el('span.head', {}, k.gifts[n].name), el('small', {}, k.gifts[n].about))))), l < most ? el('p.dim', {}, next ? `Now ${now.join(', ')}. Goes up to level ${most}.` : `Goes up to level ${most}.`) : null);
}
let body = null;
function draw() {
  const got = K.known().sort((a, b) => K.levelOf(b) - K.levelOf(a) || K.xpOf(b) - K.xpOf(a)), rest = K.IDS.filter((id) => !got.includes(id));
  body.replaceChildren(...[el('p.dim', {}, D.words.hint), ...got.map(row), rest.length ? el('div.label.dim', { style: 'margin-top:14px' }, `Still to find: ${rest.length}`) : null, ...rest.map((id) => el('div.skill.none', {}, el('div.t', {}, icon('help'), el('div.g', {}, el('small', {}, K.LIST[id].how)))))].filter(Boolean));
}
export function skillsScreen(show = null) { open = show; body = el('div.rows.skills', { style: 'gap:9px' }); draw(); return sheet({ title: 'Skills', body }); }

/* what the news sounds like. Every fifth level gets the big poster, the rest share one small note */
export function tell(list) {
  const small = new Map(); for (const n of list) { const k = K.LIST[n.id]; if (n.gift) { banner({ level: true, kick: words(D.words.gift, { name: k.name, level: n.level }), name: n.gift.name, say: n.gift.about }); small.delete(n.id); } else small.set(n.id, words(n.learned ? D.words.learned : D.words.up, { name: k.name, level: n.level })); }
  if (small.size) toast([...small.values()].slice(0, 3).join('  ·  '), 3.4);
}
export function join(game) {
  STATS_PANELS.push(() => el('button.row', { onclick: () => { document.querySelector('.sheet .foot .btn.plain')?.click(); skillsScreen(); } }, icon('up'), el('div.g', {}, el('div.head', {}, 'Skills'), el('small', {}, K.known().length ? `${K.known().length} started. ${D.words.stats}` : D.words.stats))));
  const calm = () => ['map', 'room'].includes(game.view()) && !game.g.fighting && !document.querySelector('.cut, .scene, #start, #boxshow, #floorcard, #fight, #toast'); let wait = [];
  if (game.S.sceneDone) { const had = K.meet(); if (had.length) wait.push(() => toast(`You’ve been practicing: ${had.map((id) => `${K.LIST[id].name} ${K.levelOf(id)}`).join('  ·  ')}`, 5)); } else K.meet();
  setInterval(() => { K.walk({ mode: ME.mode, tooFast: ME.tooFast }); if (!calm()) return; const w = wait.shift(); if (w) return w(); const n = K.news(); if (n.length) tell(n); }, 1000); game.skills = { K, open: skillsScreen };
}
