/* Solid blocks (the buildings): anyone can walk through one, it just costs a little health and some dignity.
   The low walls between them never hurt. Tapping goes round both; real steps (GPS) can lead anywhere. */
import { WM } from '../map/worldmap.js'; import { ME } from '../walk.js'; import * as ST from '../core/stats.js'; import { emit } from '../core/events.js'; import { fx } from '../systems/gifts.js';
export default {
  start(g, o) { o.was = null; o.next = 0; },
  tick(g, o) {
    if (!o.wallHurts || fx().walls || !g.playing()) return; const inWall = WM.wallAt(ME.x, ME.z); if (o.was === false && inWall && ME.moving && !g.nearPlace(30) && performance.now() > o.next) { o.next = performance.now() + (o.wallEverySeconds || 25) * 1000; ST.setHealth(Math.max(1, ST.health() - o.wallHurts)); g.thud(); emit('wall.crossed', { hurts: o.wallHurts }); } o.was = inWall;
  },
};
