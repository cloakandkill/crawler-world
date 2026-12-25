/* Which species and classes to offer somebody, from how they've played, and the choosing itself.
   Data: content/species.js, content/classes.js · the screen: js/ui/career.js · what they do: js/systems/gifts.js
   suggest('classes') gives three ids, best first. choose('species', 'cat') makes it so. */
import CLASSES from '../../content/classes.js'; import SPECIES from '../../content/species.js'; import ITEMS from '../../content/items.js'; import SET from '../../content/settings.js'; import ACH from '../../content/achievements.js'; import MONSTERS from '../../content/monsters.js'; import { S, save } from '../core/save.js'; import { emit } from '../core/events.js'; import * as ST from '../core/stats.js'; import { fx, forget } from './gifts.js';
export const LISTS = { classes: CLASSES, species: SPECIES };
const likes = (save) => { const got = save.achievements || {}, st = save.stats || {}, n = Math.max(1, st.won || 0), c = save.counts || {}; return { close: !!got.by_a_thread, clean: !!got.untouchable || (st.perfect || 0) / n > 2, bold: !!got.punching_up || !!got.moth, careful: (c['fight.fled'] || 0) >= 3, loud: (save.viewers?.best || 0) >= 2500 }; };
/* points for one entry; `lastly` says what earned them, so a guide can explain the offer */
export function score(e, save = S) {
  const F = e.fits || {}, worn = save.bag?.find((i) => i.id === save.worn?.weapon), swing = ITEMS.weapons[worn?.item || 'bare_hands'].swing, got = save.achievements || {}, beat = save.beatenKinds || {}, why = []; let v = e.always ? .5 : 0;
  if (F.weapon?.includes(swing)) { v += 2; why.push('weapon'); } for (const a of F.achievement || []) if (got[a]) { v += 1.5; why.push(a); } for (const m of F.beaten || []) if (beat[m] >= 3) { v += 1.5; why.push(m); } if (F.likes && likes(save)[F.likes]) { v += 1.5; why.push(F.likes); } return { v, why };
}
export function suggest(kind, save = S, n = 3) { return Object.entries(LISTS[kind]).map(([id, e], i) => ({ id, i, ...score(e, save) })).sort((a, b) => b.v - a.v || a.i - b.i).slice(0, n); }

/* ---------- choosing ---------- */
const FIELD = { species: 'species', classes: 'class' }; export const mine = (kind) => S.hero[FIELD[kind]] || null;
/* may this one be chosen now? The first time from `fromFloor` on; again only on some floors, or with a gift for it */
export const mayChoose = (kind) => S.floor.number >= SET.classes.fromFloor && (!mine(kind) || SET.classes.changeMindOn.includes(S.floor.number) || (kind === 'species' && fx().rethink));
export function choose(kind, id) { const was = mine(kind), set = () => { S.hero[FIELD[kind]] = id; forget(); }; if (ST.keepShare) ST.keepShare(set); else set(); save(true); emit(kind === 'species' ? 'species.chosen' : 'class.chosen', { [FIELD[kind]]: id, name: LISTS[kind][id].name, was, changed: !!was && was !== id }); }
/* what would be different: [{ name, now, then }] */
const NUMBERS = [['Damage', () => ST.power()], ['Armor', () => ST.armour()], ['Health', () => ST.maxHealth()], ['Stamina', () => ST.maxStamina?.() ?? 0], ['Mana', () => ST.maxMana?.() ?? 0]];
export function changes(kind, id) { const h = S.hero, k = FIELD[kind], was = h[k], look = () => NUMBERS.map(([, f]) => Math.round(f())), a = look(); h[k] = id; forget(); const b = look(); h[k] = was; forget(); return NUMBERS.map(([name], i) => ({ name, now: a[i], then: b[i] })).filter((r) => r.now !== r.then); }
/* why somebody is being offered this, in the guide's words */
const HABIT = { close: 'you win by the skin of your teeth', clean: 'you’re hardly ever hit', bold: 'you pick on bigger things', careful: 'you know when to leave', loud: 'people like watching you' }, SWING = { punch: 'you hit things with your hands', overhead: 'you like a big swing', thrust: 'you like to keep them at arm’s length', throw: 'you throw things' };
export function because(kind, id) { const e = LISTS[kind][id], { why } = score(e); if (!why.length) return null; const w = why[0]; if (w === 'weapon') { const it = S.bag.find((i) => i.id === S.worn.weapon); return SWING[ITEMS.weapons[it?.item || 'bare_hands'].swing]; } if (HABIT[w]) return HABIT[w]; const a = ACH.find((x) => x.id === w); if (a) return `it says “${a.name}” on your file`; if (MONSTERS[w]) return `you’ve met a lot of ${MONSTERS[w].name}s`; return null; }
