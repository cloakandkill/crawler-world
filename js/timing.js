/* =====================================================================
   THE RINGS: how good was that tap? One sum decides both how thick the
   rings are drawn and what a tap is worth, so what you see is what you get.
   Numbers: content/settings.js, `fights.rings`. Guide: docs/TIMING.md
   Drawn by js/ui/fight-ui.js; used by js/fight.js and js/social/duel.js.
   ===================================================================== */
import SET from '../content/settings.js'; const F = SET.fights, R = F.rings;

/* distances from the middle of the target band, in the units the rings are drawn in. wide: 1.2 = a fifth more room, and a thicker band to match */
export function bands(wide = 1) {
  const target = R.target * wide, touch = (target + R.moving) / 2;                 // further apart than `touch` and the two don't meet any more
  return { target, perfect: touch - R.mostly * Math.min(target, R.moving), good: touch, ok: touch + R.near * wide };
}
/* how much of the moving ring lies on the target band, 0 to 1 */
export const overlap = (d, wide = 1) => Math.max(0, Math.min(1, (bands(wide).good - Math.abs(d)) / Math.min(R.target * wide, R.moving)));
export function judge(d, wide = 1) { const b = bands(wide), x = Math.abs(d); return x <= b.perfect ? 'perfect' : x < b.good ? 'good' : x <= b.ok ? 'ok' : 'miss'; }

/* how far a ring starts from the target. Yours always the same way, so a shorter `ring` is harder. Theirs at a steady speed, so a faster swing
   leaves less time to look but the same time to tap */
export const travel = (kind, seconds) => (kind === 'dodge' ? Math.min(R.dodge.most, R.dodge.speed * seconds) : R.travel);

/* what js/ui/fight-ui.js answers. A strike: how far off, as a share of the ring's way (1 = no tap). A dodge: seconds, before (-) or after the moment (null = no tap) */
export const grade = (off, wide = 1) => (off == null ? 'miss' : judge(off * R.travel, wide));
export const gradeDodge = (off, s) => (off == null ? 'miss' : judge(off * s.speed, s.wide));
/* one of their strikes, filled in with the windows it comes to in seconds */
export function dodgeRing(s) { const speed = travel('dodge', s.seconds) / s.seconds, b = bands(s.wide); return { ...s, speed, perfect: b.perfect / speed, good: b.good / speed, ok: b.ok / speed, late: Math.min(R.dodge.late, b.ok / speed) }; }

/* a made-up player for the checkers and balance tests: taps that are `sd` seconds out, give or take */
const bell = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
export const pretend = (sd = R.pretend, rnd = Math.random) => ({ kind, seconds = 1, late = 9 }) => { const off = bell(rnd) * sd; return kind === 'dodge' ? (off > late ? null : off) : Math.min(1, Math.abs(off) / seconds); };
