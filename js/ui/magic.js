/* Magic on screen: the badge on a tile, the list of effects, the warnings before you put something on, and the keeper's
   counter where curses come off. What it all does: js/systems/magic.js. Data: content/effects.js. Guide: docs/MAGIC-GEAR.md */
import { el, icon } from './ui.js'; import { S } from '../core/save.js'; import * as ST from '../core/stats.js'; import * as MG from '../systems/magic.js'; import STATS from '../../content/stats.js'; import { SHOP_TABS } from './shop.js'; import { sfx } from '../audio.js';
export const TEXT = {
  catch: 'The catch', cursed: 'Cursed. Once it’s on, only a Safe Room keeper can get it off. They do it for free.', lifted: 'The curse is off. It’s just a thing now.', fleeting: 'It turns to dust the moment you take it off.', off: 'Not working right now',
  tooMany: `You’re wearing ${MG.RULES.mostCatches} drawbacks already. That’s the most one person can carry. Take one off first.`, stuck: (n) => `${n} won’t come off. Any Safe Room keeper can fix that, for free.`,
  tab: 'Curses', keeper: ['Hold still. This tickles, or it doesn’t, and then we’ve got a problem.', 'You put it ON? On purpose? Give it here.', 'Free of charge. I like a laugh.'], done: 'There. It’ll come off like anything else.', none: 'Nothing on you is cursed. Come back when you’ve been silly.',
};
/* on a tile: what kind of magic, and a mark when there's a catch */
export const badge = (it) => { const k = MG.kindOf(it); return k ? el('span.mg', { style: `--mc:var(--ink-${MG.KINDS[k].ink})`, title: MG.KINDS[k].name }, icon(MG.KINDS[k].icon), MG.cursed(it) ? icon('skull', 'c') : MG.catches(it).length ? el('i', {}, '!') : null) : null; };
export const kindLabel = (it) => { const k = MG.kindOf(it); return k ? el('span.statchip', { style: `--sc:var(--ink-${MG.KINDS[k].ink})` }, icon(MG.KINDS[k].icon), ` ${MG.KINDS[k].name}${it.wild ? ', and wild' : ''}`) : null; };
const statWords = (e) => Object.entries(MG.statsOf(e)).map(([k, n]) => `${n > 0 ? '+' : '−'}${Math.abs(n)} ${STATS.stats[k].name}`).join(', ');
export const line = (e, off) => el('div.fx' + (e.catch ? '.catch' : '') + (off ? '.off' : ''), {}, icon(e.icon), el('div', {}, el('b', {}, e.name + '. '), MG.say(e), statWords(e) ? el('span.st', {}, ` ${statWords(e)}.`) : null, off ? el('small', {}, TEXT.off) : null));
/* everything magic about one thing, for its card in the Bag. The catch always stands in a box of its own */
export function part(it) {
  const l = MG.effectsOf(it); if (!l.length) return null; const on = MG.active().filter((e) => e.it === it && e.off).map((e) => e.id), p = l.filter((e) => !e.catch), c = l.filter((e) => e.catch), d = ST.defOf(it), why = MG.whyPicked(it), warn = l.filter((e) => e.mark).map((e) => MG.MARKS[e.mark].warn);
  return el('div.magic', {}, why ? el('p.why', {}, icon('heart'), el('span', {}, why)) : null, p.map((e) => line(e, on.includes(e.id))),
    c.length || d.cursed || d.fleeting ? el('div.thecatch', {}, el('div.label', {}, TEXT.catch), c.map((e) => line(e, on.includes(e.id))), d.cursed ? el('div.fx', {}, icon('skull'), el('div', {}, it.lifted ? TEXT.lifted : TEXT.cursed)) : null, d.fleeting ? el('div.fx', {}, icon('clock'), el('div', {}, TEXT.fleeting)) : null, warn.map((w) => el('div.fx', {}, icon('lock'), el('div', {}, el('b', {}, w))))) : null,
    d.play ? el('small.dim', {}, `How to use it: ${d.play}`) : null);
}
/* what stops you from wearing it, in words, or null */
export const inTheWay = (it) => { const b = MG.blocked(it); return !b ? null : b.why === 'cursed' ? TEXT.stuck(MG.nameOf(b.it)) : TEXT.tooMany; };
/* worth a second tap: things you can't simply undo */
export const mindIt = (it) => MG.cursed(it) || MG.effectsOf(it).some((e) => e.mark && !S.marks?.[e.mark]);
/* the marks that follow you, for the Stats screen */
export const marksPanel = () => { const l = MG.marks(); return l.length ? el('div.panel.magic', {}, el('div.label', {}, 'What follows you'), l.map((m) => el('div.fx', {}, icon(m.icon), el('div', {}, el('b', {}, m.name + '. '), `${m.about} ${m.due ? `It catches up with you on Floor ${m.due}.` : ''}`)))) : null; };
/* the keeper's counter: only there when you're wearing something cursed */
SHOP_TABS.push({ id: 'curses', label: TEXT.tab, when: () => MG.cursedWorn().length > 0, draw: (room, tools) => { const l = MG.cursedWorn(); return el('div.rows', {}, l.length ? l.map((it) => el('div.panel.magic', {}, el('div.head', {}, MG.nameOf(it)), el('p.dim', {}, TEXT.keeper[l.length % TEXT.keeper.length]), el('button.btn', { onclick: () => { MG.liftCurse(it.id); sfx('perfect'); tools.say(TEXT.done); tools.redraw(); } }, 'Lift the curse'))) : el('p.dim', {}, TEXT.none)); } });
