/* What Magic and Bag list in a fight, in which order, and why something can't be used now. No drawing here (that's js/ui/fight-ui.js).
   Words: content/fight-screen.js. Guide: docs/FIGHT-SCREEN.md */
import { S } from '../core/save.js'; import * as ST from '../core/stats.js'; import * as B from './bag.js'; import ITEMS from '../../content/items.js'; import SPELLS from '../../content/spells.js'; import D from '../../content/fight-screen.js';
const W = D.words, turns = (n) => (n === 1 ? W.turn : W.turns.replace('{n}', n));
export const say = (text, n) => text.replace('{turns}', turns(n)).replace('{n}', n);

/* what a spell does, in a few words: `short` in content/spells.js */
export const spellWords = (sp) => (sp.short || sp.about).replace('{heal}', Math.round((sp.heal || 0) * 100) + '%');

/* null = you can use it. Otherwise the reason you can't. f: the fight (js/fight.js) */
function spellOff(id, f) {
  const sp = SPELLS[id]; if (f.rest[id]) return say(W.ready, f.rest[id]);
  if (f.mana < sp.cost) return say(W.noMana, Math.floor(f.mana));
  return !sp.hurts && !sp.stun && f.mine >= f.myMax ? W.full : null;
}
function snackOff(d, f) {
  if (d.boost || (d.heals && f.mine < f.myMax) || (d.mana && f.mana < f.manaMax) || (d.stamina && ST.stamina() < ST.maxStamina())) return null;
  return d.heals && !d.mana && !d.stamina ? W.full : W.noNeed;
}

/* { magic: [...], bag: [...] }: your quick slots first, and whatever you can't use now at the end */
export function picks(f) {
  const first = B.quick(), place = (k) => { const i = first.indexOf(k); return i < 0 ? 99 : i; }, order = (l) => l.sort((a, b) => !!a.off - !!b.off || place(a.key) - place(b.key));
  const magic = ST.knownSpells().map((id) => ({ key: 'spell:' + id, id, d: SPELLS[id], off: spellOff(id, f) }));
  const bag = Object.entries(ITEMS.snacks).filter(([id, d]) => S.snacks[id] > 0 && (d.heals || d.mana || d.stamina || d.boost)).sort((a, b) => (b[1].heals || 0) - (a[1].heals || 0)).map(([id, d]) => ({ key: 'snack:' + id, id, d, n: S.snacks[id], off: snackOff(d, f) }));
  return { magic: order(magic), bag: order(bag) };
}
