/* Which species and classes to offer somebody, from how they've played. Data: content/species.js, content/classes.js.
   No screen yet: that comes with Floor 3. suggest('classes') gives three ids, best first. */
import CLASSES from '../../content/classes.js'; import SPECIES from '../../content/species.js'; import ITEMS from '../../content/items.js'; import { S } from '../core/save.js';
export const LISTS = { classes: CLASSES, species: SPECIES };
const likes = (save) => { const got = save.achievements || {}, st = save.stats || {}, n = Math.max(1, st.won || 0), c = save.counts || {}; return { close: !!got.by_a_thread, clean: !!got.untouchable || (st.perfect || 0) / n > 2, bold: !!got.punching_up || !!got.moth, careful: (c['fight.fled'] || 0) >= 3, loud: (save.viewers?.best || 0) >= 2500 }; };
/* points for one entry; `lastly` says what earned them, so a guide can explain the offer */
export function score(e, save = S) {
  const F = e.fits || {}, worn = save.bag?.find((i) => i.id === save.worn?.weapon), swing = ITEMS.weapons[worn?.item || 'bare_hands'].swing, got = save.achievements || {}, beat = save.beatenKinds || {}, why = []; let v = e.always ? .5 : 0;
  if (F.weapon?.includes(swing)) { v += 2; why.push('weapon'); } for (const a of F.achievement || []) if (got[a]) { v += 1.5; why.push(a); } for (const m of F.beaten || []) if (beat[m] >= 3) { v += 1.5; why.push(m); } if (F.likes && likes(save)[F.likes]) { v += 1.5; why.push(F.likes); } return { v, why };
}
export function suggest(kind, save = S, n = 3) { return Object.entries(LISTS[kind]).map(([id, e], i) => ({ id, i, ...score(e, save) })).sort((a, b) => b.v - a.v || a.i - b.i).slice(0, n); }
