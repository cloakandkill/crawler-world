/* =====================================================================
   CHOOSING A SPECIES AND A CLASS, and the card that shows what you are.
   Words, numbers and pictures: content/species.js, content/classes.js.
   Who is offered what, and what would change: js/systems/classes.js
   career('species') opens the screen and answers true once somebody chose.
   ===================================================================== */
import { el, icon, sheet, add } from './ui.js'; import { LISTS, suggest, choose, mine, mayChoose, changes, because } from '../systems/classes.js'; import { borrowed } from '../systems/gifts.js'; import SET from '../../content/settings.js'; import ITEMS from '../../content/items.js'; import * as ST from '../core/stats.js'; import { S } from '../core/save.js'; import { itemPic } from '../view/snap.js'; import { sfx } from '../audio.js'; import { wait } from '../util.js';
const TEXT = {
  species: { title: 'What are you?', intro: 'Three that suit you, going by how you’ve played. Tap one to look closer.', all: 'All of them', yes: (n) => `Be ${an(n)}`, done: 'You are now', of: 'species' },
  classes: { title: 'What do you do?', intro: 'Three jobs with your name on them. Tap one to look closer.', all: 'All of them', yes: (n) => `Be ${an(n)}`, done: 'You are now', of: 'class' },
};
const an = (n) => (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n, SHORT = { strength: 'STR', constitution: 'CON', dexterity: 'DEX', intelligence: 'INT', charisma: 'CHA' }, LONG = { strength: 'Strength', constitution: 'Constitution', dexterity: 'Dexterity', intelligence: 'Intelligence', charisma: 'Charisma' }, SWING = { punch: 'fists', overhead: 'big swings', thrust: 'spears and sticks', throw: 'things you throw' };
const sign = (n) => (n > 0 ? '+' : '−') + Math.abs(n);
/* the picture on a card: a species has an icon, a class its favourite thing */
export const face = (kind, id) => { const e = LISTS[kind][id], d = el('div.cface', { style: `--cc:var(--ink-${e.ink || 'amber'})` }); if (e.pic) { const img = el('img', { alt: '' }), fb = icon((ITEMS.weapons[e.pic] || ITEMS.armour[e.pic]).icon || 'star'); d.append(fb); itemPic({ item: e.pic, tier: 'gold' }).then((u) => { if (u) { img.src = u; fb.replaceWith(img); } }); } else d.append(icon(e.icon || 'star')); return d; };
const chips = (e) => el('div.cchips', {}, Object.entries(e.stats || {}).map(([k, n]) => el('span' + (n < 0 ? '.less' : ''), {}, `${sign(n)} ${SHORT[k]}`)));
/* everything about one: what it is, what it gives, what changes for you */
function detail(kind, id) {
  const e = LISTS[kind][id], why = because(kind, id), rows = [], was = LISTS[kind][mine(kind)]?.stats || {}, live = !!ST.SOURCES;
  for (const k of Object.keys(LONG)) { const d = (e.stats?.[k] || 0) - (was[k] || 0); if (!d && !e.stats?.[k]) continue; const now = live ? ST.stat(k) : null; rows.push(line(LONG[k], live ? [now, Math.max(0, now + d)] : null, live ? d : e.stats?.[k] || 0)); }
  if (live) for (const c of changes(kind, id)) rows.push(line(c.name, [c.now, c.then], c.then - c.now));
  let hand = null; if (e.likes) { const it = S.bag.find((i) => i.id === S.worn.weapon), W = ITEMS.weapons[it?.item || 'bare_hands'], ok = e.likes.includes(W.swing), p = Math.round((SET.classes.likedWeapon - 1) * 100); hand = el('p' + (ok ? '.good' : ''), {}, icon(ok ? 'check' : 'help'), el('span', {}, ok ? `Good with ${e.likes.map((s) => SWING[s]).join(' and ')}: +${p}% damage, and that includes your ${W.name}.` : `Good with ${e.likes.map((s) => SWING[s]).join(' and ')}: +${p}% damage. Your ${W.name} isn’t one of those.`)); }
  const today = e.gift.does?.borrow ? LISTS.classes[borrowed({ ...S.hero, class: id })] : null;
  return el('div.career', { style: `--cc:var(--ink-${e.ink || 'amber'})` }, el('div.ctop', {}, face(kind, id), el('div', {}, el('div.head.cname', {}, e.name), el('p', {}, e.about))), why ? el('div.cwhy', {}, `For you, because ${why}.`) : null,
    el('div.panel.cgift', {}, el('div.label', {}, 'New power'), el('div.head', {}, e.gift.name), el('p', {}, e.gift.about), today ? el('p.dim', {}, `Today: ${today.name}. ${today.gift.about}`) : null),
    e.catch ? el('div.panel.ccatch', {}, el('div.label', {}, 'The catch'), el('p', {}, e.catch)) : null, hand,
    rows.length ? el('div.panel', {}, el('div.label.dim', {}, live ? 'You now, and after' : 'What it adds'), el('div.cnums', {}, rows)) : el('div.panel.dim', {}, 'Your numbers stay exactly as they are.'),
    e.later?.length ? el('div.panel', {}, el('div.label.dim', {}, 'On Floor 6 it splits into'), e.later.map(([n, a]) => el('p', {}, el('b', {}, n + '. '), a + '.'))) : null);
}
const line = (name, pair, d) => el('div.cnum' + (d > 0 ? '.more' : d < 0 ? '.less' : ''), {}, el('span', {}, name), pair ? el('span.cwas', {}, String(pair[0])) : null, pair ? icon('arrow', 'to') : null, el('b', {}, pair ? String(pair[1]) : sign(d)));
/* ---------- the choosing screen ---------- */
export function career(kind) {
  const T = TEXT[kind], list = LISTS[kind], offers = suggest(kind, S, SET.classes.offers).map((o) => o.id), now = mine(kind); let id = now && !offers.includes(now) ? now : offers[0], every = !!now && !offers.includes(now);
  return new Promise((ok) => {
    let chose = false; const tiles = el('div.ctiles'), more = el('button.btn.plain.small', { onclick: () => { every = !every; sfx('tap'); draw(); } }), info = el('div'), yes = el('button.btn', { onclick: () => take() });
    const tile = (k) => el('button.ctile' + (k === id ? '.on' : ''), { 'aria-pressed': String(k === id), onclick: () => { id = k; sfx('card'); draw(); s.node.scrollTo?.({ top: every ? info.offsetTop - 80 : 0, behavior: 'smooth' }); } }, face(kind, k), el('span.label', {}, list[k].name), chips(list[k]), k === now ? el('i.cnow', {}, 'You') : null);
    const draw = () => { tiles.replaceChildren(...(every ? [...offers, ...Object.keys(list).filter((k) => !offers.includes(k))] : offers).map(tile)); more.textContent = every ? 'Just my three' : `${T.all} (${Object.keys(list).length})`; info.replaceChildren(detail(kind, id)); yes.textContent = id === now ? 'Stay as you are' : T.yes(list[id].name); };
    const take = async () => { chose = true; const was = now === id; s.close(); if (!was || !now) { choose(kind, id); await fanfare(kind, id); } ok(true); };
    draw(); const s = sheet({ title: T.title, cls: '.careersheet', body: el('div.rows', { style: 'gap:14px' }, el('p', {}, T.intro), tiles, more, info, el('p.dim', {}, SET.classes.changeMindOn.includes(S.floor.number) ? `You can come back and change your mind while you’re on Floor ${S.floor.number}.` : 'This one is for keeps.')), foot: yes, back: 'Not yet', onclose: () => { if (!chose) ok(false); } });
  });
}
/* the big moment: name in lights */
async function fanfare(kind, id) { const e = LISTS[kind][id]; sfx('level'); const n = add(el('div', { id: 'becomes', style: `--cc:var(--ink-${e.ink || 'amber'})`, role: 'status' }, el('div.burst'), el('div.in', {}, el('div.kick', {}, TEXT[kind].done), face(kind, id), el('div.title', { style: `--n:${Math.max(...e.name.split(' ').map((w) => w.length))}` }, e.name), el('p', {}, `${e.gift.name}. ${e.gift.about}`)))); await Promise.race([wait(3.6), new Promise((r) => { n.onclick = r; })]); n.classList.add('out'); await wait(.3); n.remove(); }
/* ---------- what you are, from the Menu ---------- */
export function card() {
  const part = (kind, what) => { const id = mine(kind); if (!id) return el('div.panel.dim', {}, `No ${what} yet. That’s Floor ${SET.classes.fromFloor}.`); return el('div.rows', {}, detailShort(kind, id), mayChoose(kind) ? el('button.btn.plain.small', { onclick: () => { s.close(); career(kind); } }, 'Choose again') : null); };
  const s = sheet({ title: 'Who you are', body: el('div.rows', { style: 'gap:18px' }, part('species', 'species'), part('classes', 'class')) }); return s;
}
const detailShort = (kind, id) => { const e = LISTS[kind][id], b = kind === 'classes' ? borrowed() : null; return el('div.career', { style: `--cc:var(--ink-${e.ink || 'amber'})` }, el('div.ctop', {}, face(kind, id), el('div', {}, el('div.head.cname', {}, e.name), chips(e))), el('div.panel.cgift', {}, el('div.head', {}, e.gift.name), el('p', {}, e.gift.about), b ? el('p.dim', {}, `Today: ${LISTS.classes[b].name}. ${LISTS.classes[b].gift.about}`) : null)); };
