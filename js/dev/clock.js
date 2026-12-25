/* DEVMODE: skipping ahead. Everything in the game that waits (rests, boosts, bosses coming back, daily specials, the floor's
   days) asks the clock, so the clock is what moves. Only in a test copy that isn't online: the time you skipped would stay
   behind in a real save, and Firebase checks the real time. */
import { S, save, extra } from '../core/save.js'; import { testing, testOnline } from './flag.js';
const Real = globalThis.Date; let off = 0;
export const may = () => testing() && !testOnline(); export const skipped = () => off;
function use(ms) { off = ms; if (!ms) { globalThis.Date = Real; return; } globalThis.Date = class Date extends Real { constructor(...a) { a.length ? super(...a) : super(Real.now() + off); } static now() { return Real.now() + off; } }; }
export function skip(ms) { if (!may()) return false; use(off + ms); extra('dev').clock = off; save(true); return true; }
export function reset() { use(0); extra('dev').clock = 0; save(true); }
/* a test copy keeps its own time */
export function resume() { const t = S.ext.dev?.clock; if (t && may()) use(t); }
