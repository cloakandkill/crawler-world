/* The days of a floor on screen: the list behind the "Day 3 of 7" chip, and the question at the Stairwell.
   Words and numbers: content/days.js. What they mean: js/systems/days.js. Guide: docs/DAYS.md */
import { el, icon, sheet } from './ui.js'; import DAYS from '../../content/days.js'; import LOOT from '../../content/loot-boxes.js'; import * as DAY from '../systems/days.js'; import * as PACE from '../systems/pace.js'; import P from '../../content/pace.js'; import { S } from '../core/save.js'; import { boxPic, into } from '../view/snap.js'; import { fmt } from '../util.js'; import { choice } from './screens.js';
const W = DAYS.words, tierName = (t) => LOOT.tiers[t].name, times = (n) => `×${n}`, plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`, colour = (t) => `color:${LOOT.tiers[t].colour}`;
export const fillIn = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const skulls = (n) => el('span.skulls', { 'aria-label': `Danger ${n} of 5` }, [1, 2, 3, 4, 5].map((i) => el('i' + (i <= n ? '.on' : ''), {}, icon('skull'))));
/* what a day brings, in a few words each */
function brings(c, d) {
  const out = [`Viewers ${times(c.viewers)}`]; if (c.xp > 1) out.push(`XP ${times(c.xp)}`); if (c.gold > 1) out.push(`Gold ${times(c.gold)}`); if (c.levels) out.push(`Monsters up to level ${DAY.levelsNow(d)[1]}`); if (c.hits > 1) out.push(`They hit ${times(c.hits)}`); if (c.dare) out.push('More giants'); if (c.drops) out.push('More boxes'); if (c.better) out.push('Boxes can be better'); if (c.bossBetter) out.push('Boss Boxes can be better'); return el('div.chips', {}, out.map((t) => el('span.statchip', {}, t)));
}
const ask = (r) => el('div.row' + (r.done ? '.got' : ''), {}, r.box ? into(el('img', { alt: '', width: 58, height: 58, style: 'margin:-6px 0' }), boxPic(r.box[1])) : icon('star'), el('div.g', {}, el('div.head', {}, r.text), el('small', {}, r.done ? 'Done' : [r.need > 1 ? `${r.n} of ${r.need}. ` : '', r.box ? `${tierName(r.box[1])} ${LOOT.boxes[r.box[0]].name}` : ''].join(''))), r.done ? icon('check') : null);
export function daysScreen() {
  const d = DAY.floorNow(), n = DAY.dayOf(); if (!n) return null; const c = DAY.today(), all = DAY.allDays(d), asks = DAY.requests(), open = asks.filter((r) => !r.done), last = DAY.lastDay(), late = (d.rules || []).filter((r) => r.fromDay);
  const line = (x) => { const r = asks.find((q) => q.day === x.day), then = x.day > n, boss = late.some((l) => l.fromDay === x.day); return el('div.row.day' + (x.day === n ? '.now' : then ? '.ahead' : '.past'), {}, el('b.num', {}, String(x.day)), el('div.g', {}, el('div.head', {}, x.name), el('small', {}, then ? x.tease || '' : x.day === n ? 'Today' : r ? (r.done ? 'Request done' : 'Its request is still open') : '')), el('div.side', {}, el('b', {}, times(x.viewers)), then && x.request?.box ? el('span', { style: colour(x.request.box[1]) }, icon('box')) : null, boss && then ? el('span', { style: 'color:var(--ink-red)' }, icon('crown')) : null, !then && r?.done ? icon('check') : null)); };
  return sheet({ title: last ? 'Last day' : `Day ${n}`, body: el('div.rows', { style: 'gap:14px' },
    el('div.panel.today', {}, el('div.sec', {}, el('div.head', { style: 'font-size:26px' }, c.name), skulls(c.danger)), c.say || c.tease ? el('p', {}, c.say || c.tease) : null, brings(c, d)),
    last ? el('div.panel.warn', {}, icon('clock'), el('div', {}, S.beaten[d.number] || !d.boss ? W.lastDay : W.lastShut)) : null,
    paceRow(),
    open.length ? [el('div.label.dim', {}, open.length === 1 ? W.request : W.request + 's'), ...open.map(ask)] : null,
    el('div.label.dim', {}, `The ${all.length} days of ${d.name}`), el('div.rows', { style: 'gap:6px' }, all.map(line)), el('p.dim', {}, W.counts)) });
}
/* at an open Stairwell */
/* today's level (content/pace.js), for this screen and the Stats screen */
export const paceRow = () => { const p = PACE.say(); return p ? el('div.panel.pace', {}, el('span.lv', {}, String(p.n)), el('div', {}, el('div.head', {}, p.name), el('small', {}, p.about))) : null; };
export function leaveScreen({ next, pic, go }) {
  const L = DAY.leaving(), what = `Floor ${next.number}: ${next.name}. Your gear comes with you. This floor doesn’t.`; if (!L) return choice({ title: 'Going down', pic, text: [what], yes: 'Go down', onYes: go });
  const row = (ic, head, small, c) => el('div.row', {}, el('span.lead', { style: c || '' }, icon(ic)), el('div.g', {}, el('div.head', {}, head), small ? el('small', {}, small) : null)), over = !L.left, rows = [];
  if (L.left && P.on && P.skipped) rows.push(row('star', `Levels: ${Math.round(L.left * P.skipped * 10) / 10} behind, for good`, 'Every day you skip slows your leveling a little', 'color:var(--ink-acid)'));
  if (L.left) rows.unshift(row('eye', `${plural(L.left, 'more day')}, up to ${times(L.best)} the viewers`, `It’s ${times(L.now)} today`, 'color:var(--ink-pink)'));
  if (L.boxes) rows.push(row('box', plural(L.boxes, 'Crowd Request box', 'Crowd Request boxes'), L.tiers.map(([t, n]) => `${n} ${tierName(t)}`).join(', ') + (L.open.length ? `. ${L.open.length === 1 ? 'One is' : `${L.open.length} are`} open now` : ''), 'color:var(--ink-amber)'));
  if (L.patrons.length) rows.push(row('star', plural(L.patrons.length, 'Patron Box', 'Patron Boxes'), L.patrons.map(([n, t]) => `${tierName(t)} at ${fmt(n)} viewers`).join(', '), 'color:var(--ink-violet)'));
  for (const b of L.bosses) rows.push(row('crown', b.name, L.day >= b.day ? 'Out there right now, and not beaten yet' : `A boss that only comes out on Day ${b.day}`, 'color:var(--ink-red)'));
  const s = sheet({ title: 'Going down', back: null, body: el('div.rows', { style: 'gap:14px;font-size:18px' }, into(el('img.bigpic', { alt: '', style: over && !rows.length ? '' : 'width:min(38vw,170px)' }), pic), el('p', {}, what), over ? el('p', {}, W.sawItAll) : null, rows.length ? [el('div.label.dim', {}, over ? 'Still unfinished here' : 'You’d leave behind'), el('div.rows', {}, rows)] : null, over ? null : el('p.dim', {}, W.downThere)),
    foot: [el('button.btn' + (over ? '.plain' : ''), { onclick: () => s.close() }, over ? 'Not yet' : W.stay), el('button.btn' + (over ? '' : '.plain'), { onclick: () => { s.close(); go(); } }, over ? 'Go down' : 'Go down anyway')] }); return s;
}
/* the days ran out while the Stairwell was open */
export const fellScreen = ({ floor, next, pic, go }) => choice({ title: 'Time’s up', pic, text: [fillIn(W.fell, { floor }), `Next: Floor ${next.number}, ${next.name}.`], yes: 'Go down', no: null, onYes: go });
/* rows for a Safe Room: on the notice board, and on the bed */
export const boardRow = ({ close }) => { const n = DAY.dayOf(), c = DAY.today(); return n ? el('button.row', { onclick: () => { close(); daysScreen(); } }, icon('clock'), el('div.g', {}, el('div.head', {}, `${DAY.lastDay() ? 'Last day' : `Day ${n} of ${c.days}`}: ${c.name}`), el('small', {}, `Viewers ${times(c.viewers)}. Crowd Requests open: ${DAY.openRequests().length}`))) : null; };
export const sleepRow = (go) => (DAY.canSleep() ? el('button.row', { onclick: go }, icon('clock'), el('div.g', {}, el('div.head', {}, W.sleep), el('small', {}, fillIn(W.sleepWhy, { day: DAY.dayOf() + 1 })))) : null);
