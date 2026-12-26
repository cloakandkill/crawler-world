/* What comes out of boxes, as cards, and the count of a Fan Box: three candidates, their share of the vote, the winner.
   Words: content/fan-box.js. Who's a candidate and who wins: js/systems/fan.js. Guide: docs/FAN-BOXES.md */
import { el, icon } from './ui.js'; import FAN from '../../content/fan-box.js'; import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import ODDMENTS from '../../content/oddments.js'; import WARD from '../../content/customize/wardrobe.js'; import PICS from '../customize/pics.js'; import * as ST from '../core/stats.js'; import * as MG from '../systems/magic.js'; import * as MU from './magic.js'; import { itemPic, into } from '../view/snap.js'; import { sfx } from '../audio.js';
const W = FAN.words, tc = (t) => LOOT.tiers[t]?.colour || 'var(--ink-bone)', isGear = (it) => it.kind === 'weapon' || it.kind === 'armour';
export const lookOf = (id) => WARD.items.find((i) => i.id === id);
/* the drawing of something from Customize */
export function lookPic(id) { const i = lookOf(id), s = PICS[i?.slot], n = s?.ids.indexOf(id) ?? -1; if (n < 0) return icon('hat'); const c = n % s.across, r = Math.floor(n / s.across); return el('div.lookpic', { style: `background-image:url(${s.file});background-size:${s.across * 100}% auto;background-position:${s.across > 1 ? c / (s.across - 1) * 100 : 0}% ${s.down > 1 ? r / (s.down - 1) * 100 : 0}%` }); }
const drawn = (d, size = 38) => el('div.item', { style: `font-size:${size}px;color:${d.colour}` }, icon(d.icon));
/* name, words, label and picture of anything a box can hold */
export function about(it) {
  if (it.kind === 'snack') { const d = ITEMS.snacks[it.item]; return { name: d.name + (it.n > 1 ? ` × ${it.n}` : ''), about: d.about, label: d.verb === 'Drink' || d.icon === 'potion' ? 'Drink' : 'Food', colour: 'var(--ink-bone)', pic: () => drawn(d) }; }
  if (it.kind === 'odd') { const d = ODDMENTS[it.item]; return { name: d.name, about: d.about, label: 'Junk', colour: 'var(--ink-bone)', pic: () => drawn(d) }; }
  if (it.kind === 'look') { const d = lookOf(it.item); return { name: d.name, about: 'Yours in Customize. It does nothing but look like that.', label: 'To wear', colour: 'var(--ink-cyan)', pic: () => el('div.item', { style: '--tc:var(--ink-cyan)' }, lookPic(it.item)) }; }
  return { name: MG.nameOf(it), about: ST.defOf(it).about, label: `${LOOT.tiers[it.tier].name}${it.level ? ` · level ${it.level}` : ''}`, colour: tc(it.tier), pic: () => el('div.item', { style: `--tc:${tc(it.tier)}` }, into(el('img', { alt: '' }), itemPic(it))) };
}
/* a card. onclick makes it a button. pic: another picture, e.g. a tile that opens the Bag */
export function card(it, { onclick, pic } = {}) {
  const a = about(it), magic = isGear(it) && MG.isMagic(it); return el(onclick ? 'button.got' : 'div.got', { style: `--tc:${a.colour}`, ...(onclick ? { onclick } : {}) }, pic || a.pic(), el('div', {}, el('div.label', { style: `color:${a.colour}` }, a.label), el('div.head', {}, a.name), it.id && magic ? MU.kindLabel(it) : null, it.why ? el('small.why', {}, it.why) : null, magic && it.id ? null : el('small.dim', {}, magic ? MG.effectsOf(it).map((e) => e.name).join(', ') : a.about)));
}
/* the count: bars that fill, then the winner lights up. ms = when it's all told */
export function count(P) {
  const top = Math.max(...P.things.map((t) => t.share)), rows = P.things.map((t) => { const a = about(t), bar = el('i'), num = el('b', {}, ''), n = el('div.cand', { style: `--tc:${a.colour}` }, bar, el('span.nm', {}, a.name), el('small', {}, W.moods[t.mood] || ''), num); setTimeout(() => { bar.style.width = `${t.share}%`; }, 60); const step = (k) => { num.textContent = `${Math.round(t.share * k / 12)}%`; if (k < 12) setTimeout(() => step(k + 1), 110); }; step(0); return [t, n]; });
  const node = el('div.count', {}, el('div.head', {}, W.counting), el('small', {}, W.votes.replace('{n}', P.crowd)), rows.map((r) => r[1])), ms = 1700;
  setTimeout(() => { if (!node.isConnected) return; sfx('achievement'); for (const [t, n] of rows) n.classList.add(P.pick || P.win.includes(P.things.indexOf(t)) ? 'on' : 'off'); if (!P.pick && P.win.length > 1) node.append(el('small', {}, P.win.length > 2 ? W.all : W.second)); }, ms);
  return { node, ms: ms + 700, top };
}
