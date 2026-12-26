/* The System AI on screen: its menu, the patch notes, what it said before, and the announcement after an update.
   Words and numbers: content/system-ai.js · which updates are new: js/systems/system-ai.js · guide: docs/SYSTEM-AI.md */
import SYS from '../../content/system-ai.js'; import { BUILD } from '../build.js'; import * as A from '../systems/system-ai.js'; import { el, add, icon, eyeAvatar, sheet, dockBadge, holdBanners, HEARD } from './ui.js'; import { newVersion, reload } from '../update.js'; import { sfx } from '../audio.js';
let G = null; const N = SYS.notes, KIND = Object.keys(N.kinds);
/* another row for the menu: SYSTEM_ROWS.push(() => ['star', 'Name', 'About', open]) */
export const SYSTEM_ROWS = [];
const row = (ic, name, about, fn, mark) => el('button.row', { onclick: () => { sfx('tap'); fn(); } }, icon(ic), el('div.g', {}, el('div.head', {}, name), about ? el('small', {}, about) : null), mark ? el('span.sysmark', {}, mark) : null);
const face = (text) => el('div.sysface', {}, eyeAvatar(), el('p', {}, text));
/* "Today, 2:50 AM" in the player's own time */
export function when(d, now = new Date()) { const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), ago = Math.round((day(now) - day(d)) / 864e5), t = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return `${ago === 0 ? 'Today' : ago === 1 ? 'Yesterday' : d.toLocaleDateString([], { month: 'short', day: 'numeric', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) })}, ${t}`; }

/* ---------- the menu ---------- */
export function open() {
  const M = SYS.menu, R = M.rows, w = G.where(), n = A.unread().length, left = w.days ? w.days - w.day : null, facts = { floor: w.number, level: w.level, health: w.health, unread: n, left }, go = (fn) => () => { s.close(); fn(); };
  const notesRow = () => row('bell', ...R.notes, () => patchNotes(() => { const fresh = notesRow(); nr.replaceWith(fresh); nr = fresh; }), A.unread().length ? A.fill(M.unread, { n: A.unread().length }) : null); let nr = R.notes && notesRow();
  const s = sheet({ title: M.title, cls: '.sys', body: el('div.rows', {}, newVersion() ? row('up', ...SYS.update.row, reload, SYS.update.button) : null, face(A.line(M.hello, facts)),
    el('div.label.dim', { style: 'margin-top:4px' }, M.where), el('div.panel.syswhere', {}, el('div', {}, el('div.label', {}, `Floor ${w.number}`), el('div.head', {}, w.name)), w.days ? el('div.r', {}, icon('clock'), A.fill(M.day, w)) : null),
    R.goal ? row('arrow', R.goal[0], w.goal || M.noGoal, go(G.lookAtGoal)) : null, el('div.syssp'), nr, R.said ? row('eye', ...R.said, past) : null, R.show ? row('star', ...R.show, go(G.show)) : null, SYSTEM_ROWS.map((r) => { const [ic, a, b, fn] = r(); return row(ic, a, b, go(fn)); }), R.settings ? row('gear', ...R.settings, go(G.settings)) : null) });
  if (!A.notes().length) A.load().then((l) => l.length && nr?.isConnected && (() => { const fresh = notesRow(); nr.replaceWith(fresh); nr = fresh; })()); return s;
}

/* ---------- the patch notes ---------- */
function noteCard(n, isNew, isOpen) {
  const card = el('section.sysnote' + (isOpen ? '.open' : '') + (isNew ? '.new' : '')), body = el('div.in', {}, n.say ? el('p.say', {}, n.say) : null, KIND.filter((k) => n[k]?.length).map((k) => el('div.k.' + k, {}, el('span.label', {}, N.kinds[k]), el('ul', {}, n[k].map((t) => el('li', {}, t))))));
  const top = el('button.top', { 'aria-expanded': String(isOpen), onclick: () => { sfx('tap'); const o = card.classList.toggle('open'); top.setAttribute('aria-expanded', String(o)); } }, el('span.g', {}, el('small', {}, when(A.asDate(n.build))), el('span.head', {}, n.title)), isNew ? el('span.sysmark', {}, N.fresh) : null, el('i.fold', { 'aria-hidden': 'true' })); card.append(top, body); return card;
}
export function patchNotes(onclose) {
  const box = el('div.rows'), draw = () => {
    const all = A.notes(), fresh = new Set(all.filter(A.isNew)); if (!all.length) return box.replaceChildren(face(N.none)); let shown = 0; box.replaceChildren(); const old = el('button.btn.plain.wide', { onclick: () => { sfx('tap'); more(); } }, N.older);
    const more = () => { old.remove(); const part = all.slice(shown, shown + N.page); part.forEach((n, i) => box.append(noteCard(n, fresh.has(n), shown + i < N.open || (fresh.has(n) && shown + i < N.openMost)))); shown += part.length; box.append(shown < all.length ? old : el('div.label.dim.sysbuild', {}, A.fill(N.build, { build: BUILD }))); }; more(); A.read(all); tellBadge();
  };
  const s = sheet({ title: N.title, cls: '.sys', back: 'Back', body: box, onclose }); if (A.notes().length) draw(); else { box.replaceChildren(face('…')); A.load().then(() => s.node.isConnected && draw()); } return s;
}

/* ---------- what it said before ---------- */
export function past() { const P = SYS.said, l = A.said(); return sheet({ title: P.title, cls: '.sys', back: 'Back', body: el('div.rows', {}, l.length ? l.map(([at, kind, text]) => el('div.row.sayrow.' + kind, {}, icon(P.icons[kind] || 'eye'), el('div.g', {}, el('small', {}, when(new Date(at))), el('p', {}, text)))) : face(P.none)) }); }

/* ---------- the announcement ---------- */
export function announce(l) {
  const W = SYS.news, one = l.length === 1, say = A.newsLine(l), items = one ? A.linesOf(l[0]) : l.map((n) => ({ text: n.title })), extra = items.length > W.most + 1 ? items.length - W.most : 0, cut = extra ? items.slice(0, W.most) : items;   // never “and 1 more”: that takes as much room as the one
  const done = () => { sfx('close'); box.remove(); tellBadge(); }, box = add(el('div', { id: 'sysnews', role: 'dialog', 'aria-label': W.kick }, el('div.in', {}, el('div.label.kick', {}, W.kick), face(say), one ? el('div.head.t', {}, l[0].title) : null, el('ul', {}, cut.map((i) => el('li' + (i.kind ? '.' + i.kind : ''), {}, i.text)), extra ? el('li.more', {}, A.fill(W.more, { n: extra })) : null),
    el('div.acts', {}, el('button.btn.plain', { onclick: done }, W.ok), el('button.btn.pink', { onclick: () => { done(); patchNotes(); } }, W.read)))));
  A.told(l); if (one && !extra) A.read(l); A.heard('news', `${one ? l[0].title + '. ' : ''}${say}`); sfx('achievement'); tellBadge(); return box;
}

/* ---------- starting. game: { where, lookAtGoal, show, settings, quiet } from js/game.js ---------- */
const tellBadge = () => dockBadge('system', A.unread().length);
export function start(game) {
  G = game; A.remember(); HEARD.push(A.heard); holdBanners(() => !!document.getElementById('sysnews')); let calm = 0, tries = 0; A.load().then(tellBadge);
  /* once a second: is this a good moment? It has to stay one for two looks in a row */
  const t = setInterval(() => {
    if (document.hidden) return; if (!A.notes().length) { if (++tries % 30 === 0) A.load().then(tellBadge); return; } tellBadge(); if (!SYS.news.on || !A.untold().length) return;
    calm = G.quiet() ? calm + 1 : 0; if (calm >= Math.max(2, SYS.news.afterSeconds)) { calm = 0; announce(A.untold()); }
  }, 1000); return () => clearInterval(t);
}
