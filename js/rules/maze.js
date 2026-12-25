/* Walls that are drawings: anyone can walk through one, it just costs a little health and some dignity. */
import { WM } from '../map/worldmap.js'; import { ME } from '../walk.js'; import * as ST from '../core/stats.js'; import { emit } from '../core/events.js'; import { fx } from '../systems/gifts.js';
export default {
  start(g, o) { o.was = null; o.next = 0; },
  tick(g, o) {
    if (!o.wallHurts || fx().walls || !g.playing()) return; const c = WM.clearance(ME.x, ME.z), inWall = c > 1.5 && !WM.isOpen(ME.x, ME.z); if (o.was === false && inWall && ME.moving && !g.nearPlace(30) && performance.now() > o.next) { o.next = performance.now() + (o.wallEverySeconds || 25) * 1000; ST.setHealth(Math.max(1, ST.health() - o.wallHurts)); g.thud(); emit('wall.crossed', { hurts: o.wallHurts }); } o.was = c > 1.5 ? inWall : false;
  },
};
