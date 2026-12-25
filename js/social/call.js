/* A small card that asks something while you play: a duel, or a boss your party is fighting. It never
   interrupts a fight, and goes away by itself. Used by duel.js and raid.js. Look: css/social.css, #sxCall */
import { icon } from './art.js'; import { el } from '../util.js';
const calls = new Map(); let node = null, timer = null, mayShow = () => true;
export const setup = (fn) => { mayShow = fn; };
/* { text, note, icon, until (ms), yes: [label, fn], no: [label, fn], late: fn } · the same id again changes the words */
export function call(id, o) { calls.set(id, { ...calls.get(id), ...o, id }); timer ||= setInterval(show, 250); show(); }
export function hangUp(id) { calls.delete(id); show(); }
export const calling = (id) => calls.has(id);
function show() {
  for (const c of [...calls.values()]) if (Date.now() > c.until) { calls.delete(c.id); c.late?.(); }
  const c = mayShow() ? [...calls.values()][0] : null; if (!calls.size) { clearInterval(timer); timer = null; }
  if (!c) { node?.remove(); node = null; return; }
  const key = c.id + c.text + c.note; if (node?.dataset.key !== key) {
    node?.remove(); const press = ([label, fn], cls) => el('button', { class: cls, onclick: () => { hangUp(c.id); fn?.(); } }, label);
    node = el('div', { id: 'sxCall', role: 'alertdialog' }, el('i', { html: icon(c.icon || 'sword', 30) }), el('div.in', {}, el('b', {}, c.text), c.note ? el('small', {}, c.note) : ''), el('div.bs', {}, c.yes ? press(c.yes, 'go') : '', c.no ? press(c.no, '') : ''), el('u')); node.dataset.key = key; node.dataset.from = Date.now(); document.body.append(node);
  }
  const all = c.until - node.dataset.from; node.lastChild.style.width = Math.max(0, (c.until - Date.now()) / Math.max(1, all) * 100) + '%';
}
