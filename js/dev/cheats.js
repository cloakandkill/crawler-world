/* DEVMODE: the cheats that stay on until you switch them off or reload, and how they get into a fight.
   js/game.js hands every fight's buttons to g.tuneFight(ui) before it starts. */
import STATS from '../../content/stats.js'; import * as ST from '../core/stats.js'; import { S } from '../core/save.js'; import { on } from '../core/events.js'; import { testing } from './flag.js'; import { wait } from '../util.js';
export const CH = { god: false, oneHit: false, rested: false, ready: false, perfect: false, end: null, dirty: false, fight: null };
/* once something made up is in the real save, boards, guilds and trades stay shut until the game is reloaded */
export const dirty = () => { if (!testing()) CH.dirty = true; };
let stop = null;
/* finish the fight that's on: 'won', 'lost' or 'fled' */
export function endFight(how) { if (!CH.fight) return false; dirty(); CH.end = how; stop?.(); return true; }
export function tuneFight(ui) {
  const { start, choose, ring, end } = ui, ended = () => new Promise((ok) => { stop = ok; if (CH.end) ok(); });
  ui.start = (f) => {
    CH.fight = f; CH.end = null; let mine = f.mine, hp = f.hp;
    Object.defineProperty(f, 'mine', { get: () => mine, set: (v) => { mine = CH.god && v < mine ? mine : v; }, enumerable: true, configurable: true });
    Object.defineProperty(f, 'hp', { get: () => hp, set: (v) => { hp = CH.oneHit && v < hp ? 0 : v; }, enumerable: true, configurable: true }); return start(f);
  };
  const last = () => { const how = CH.end; CH.end = null; return { end: how }; };
  ui.choose = async (f) => { if (CH.end) return last(); if (CH.ready) f.rest = {}; if (CH.rested) f.tired = false; const p = await Promise.race([choose(f), ended()]); return CH.end ? last() : p; };
  ui.ring = async (o) => { if (CH.end) return 0; if (CH.perfect) { await wait(Math.min(.18, o.seconds)); return 0; } return Promise.race([ring(o), ended().then(() => { document.getElementById('ring')?.remove(); return 0; })]); };
  ui.end = (...a) => { CH.fight = null; CH.end = null; stop = null; return end(...a); }; return ui;
}
/* never tired: the costs become nothing while it's on */
const Z = STATS.stamina, COST = ['per100Metres', 'strike', 'dodge'], was = Object.fromEntries(COST.map((k) => [k, Z[k]]));
export function rested(v) { CH.rested = v; for (const k of COST) Z[k] = v ? 0 : was[k]; if (v) ST.setStamina(ST.maxStamina()); }
on('wall.crossed', () => { if (CH.god) ST.setHealth(ST.maxHealth()); });
export const anyOn = () => ['god', 'oneHit', 'rested', 'ready', 'perfect'].filter((k) => CH[k]);
export { S };
