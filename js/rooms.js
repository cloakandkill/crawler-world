/* =====================================================================
   SAFE ROOMS: going in, what each thing in the room does, going out.
   Rooms: content/safe-rooms.js · how they're drawn: js/view/room.js
   Others can add to every room: ROOM_PANELS (a row on the notice board)
   and ROOM_DOORS (opens the spare door), both in js/ui/screens.js.
   ===================================================================== */
import ROOMS from '../content/safe-rooms.js'; import GUIDES from '../content/guides.js'; import ITEMS from '../content/items.js'; import { RoomView } from './view/room.js'; import { makeHero, wear, setLook, dropHero } from './view/hero.js'; import { sculpt } from './view/models.js'; import { snap } from './view/snap.js'; import { S, save } from './core/save.js'; import * as ST from './core/stats.js'; import { emit } from './core/events.js'; import * as LT from './systems/loot.js'; import { viewers } from './systems/show.js'; import * as UI from './ui/ui.js'; import * as SC from './ui/screens.js'; import * as LS from './lessons.js'; import { sfx, music } from './audio.js'; import { ink } from '../content/theme.js'; import { fmt, hash32, pick, wait } from './util.js'; import { onCounter } from './systems/food.js'; import * as SHOP from './ui/shop.js'; import * as BS from './ui/backstage.js'; import BACK from '../content/backstage.js';
export const RM = { id: null, def: null, place: null, view: null }; let G = null, hero = null; export const useGame = (g) => { G = g; };
/* which room is behind a door: always the same one for the same door */
export function roomFor(place, floor = S.floor.number) {
  if (place.room && ROOMS[place.room]) return place.room;   // a door you came through from Backstage says which room it is
  const all = Object.entries(ROOMS), inn = place.kind === 'settlement', ok = all.filter(([, r]) => r.floors.includes(floor) && !!r.settlement === inn), list = ok.length ? ok : all.filter(([, r]) => !r.settlement); if (place.key === 'first') { const f = list.find(([, r]) => r.first === floor) || list.find(([, r]) => r.first === true); if (f) return f[0]; }
  const sum = list.reduce((a, [, r]) => a + (r.weight || 1), 0); let k = (hash32(String(place.key) + ':' + floor) % 10007) / 10007 * sum; for (const [id, r] of list) if ((k -= r.weight || 1) < 0) return id; return list[0][0];
}
const guideHere = () => Object.keys(GUIDES).find((k) => GUIDES[k].floor === S.floor.number) || null; export const guideIn = () => !!RM.view?.guide && !!RM.def;
/* the next two run while the screen is wiped (js/game.js) */
export function open(place) { RM.view ||= new RoomView(); RM.id = roomFor(place); RM.def = ROOMS[RM.id]; RM.place = place; const g = guideHere(); hero = makeHero(S.hero.look, LT.wornItems()); RM.view.open(RM.def, { hero, guide: g && GUIDES[g], doorOpen: SC.ROOM_DOORS.length > 0, seed: hash32(String(place.key)) % 97, food: onCounter(RM.id) }); screens(); UI.inRoom(true); }
export function shut() { RM.view?.close(); RM.id = RM.def = RM.place = null; if (hero) dropHero(hero); hero = null; UI.inRoom(false); }
export function arrived() { S.rooms ||= {}; const fresh = !S.rooms[RM.id]; S.rooms[RM.id] = (S.rooms[RM.id] || 0) + 1; save(); emit('saferoom.entered', { key: RM.place.key, room: RM.id, fresh }); sfx('door'); music('safe'); UI.toast(RM.def.name, 2.6); const g = guideHere(); if (g && !LS.allDone(g) && !LS.L.on) setTimeout(() => RM.def && !LS.L.on && LS.meet(g), fresh ? 900 : 400); }
export const redress = () => hero && wear(hero, LT.wornItems()), restyle = () => RM.def && hero && setLook(hero, S.hero.look);
export const today = () => new Date().toDateString();
const face = () => snap('hob:' + RM.id, () => sculpt('models/rooms/hob.glb', RM.def.keeper.colours), { yaw: .25, face: true, zoom: .8 });
const DO = {
  exit: () => G.leaveRoom(), boxes: () => SC.boxes(G.openBox), screens: () => SC.show(), bag: () => SC.bag(), wardrobe: () => G.customize(), wardrobe: () => G.customize(), wardrobe: () => G.customize(), wardrobe: () => G.customize(),
  rest: () => SC.rest({ extra: G.sleepRow, done: (r) => { UI.hudTick(); UI.toast(r.healed ? 'Good as new' : r.hurt ? `Rested. A rest heals you again in ${SC.mins(r.wait)}` : 'Rested. Nice chair, that', 2.8); emit('room.rested', { room: RM.id, healed: r.healed }); } }),
  board: () => SC.board(RM.place, { move: G.moveRoom }), backstage: () => BS.open(), door: () => (SC.ROOM_DOORS.length ? SC.ROOM_DOORS[0].act(RM.place) : UI.toast('Boarded up. Something is being built back there', 2.8)),
  /* the keeper: the day's free drink, then the counter (js/ui/shop.js) */
  keeper() {
    const K = RM.def.keeper, k = 'cola:' + RM.place.key, first = S.counts[k] !== today() && !!ITEMS.snacks[K.gives]; let gift = null;
    if (first) { S.counts[k] = today(); S.snacks[K.gives] = (S.snacks[K.gives] || 0) + 1; save(); gift = { say: K.give, got: `+1 ${ITEMS.snacks[K.gives].name}` }; sfx('card'); }
    emit('keeper.met', { room: RM.id, gave: first }); UI.tags([]); SHOP.open({ room: RM.id, place: RM.place, def: RM.def, view: RM.view, face: face(), gift });
  },
  guide() { const g = guideHere(); if (!g) return; if (LS.L.on) return LS.nudge(); if (!LS.allDone(g)) return LS.meet(g); SC.guide(g, { play: (l) => LS.play(g, l) }); },
};
export const use = (job) => RM.def && DO[job]?.();
/* a tap in the room */
export function tap(px, py, W, H) { const h = RM.view.hit(px, py, W, H); if (!h) return; if (h.at) { sfx('tap'); return RM.view.walkTo(...h.at); } sfx('tap'); RM.view.goTo(h.spot.job, () => use(h.spot.job)); }
export const walkAnd = (job) => RM.view.goTo(job, () => use(job));
/* once a second: what's on the televisions */
export function screens(day) { RM.view?.show([{ top: 'Watching', big: fmt(viewers()), colour: ink('pink') }, { top: day ? 'Day' : 'Floor', big: day || String(S.floor.number), colour: ink('acid') }, { top: 'Tonight', big: RM.def?.special || 'YOU', colour: ink('cyan') }]); }
/* names over things */
const LABEL = { exit: ['stairs', 'Back outside'], boxes: ['box', 'Open boxes'], rest: ['heart', 'Rest'], board: ['help', 'Notices'], wardrobe: ['eye', 'Change your look'], wardrobe: ['eye', 'Change your look'], wardrobe: ['eye', 'Change your look'], wardrobe: ['eye', 'Change your look'] };
export function tags(W, H, memo) { const out = []; for (const { s, x, y, front } of RM.view.tagsAt(W, H)) { let ic = LABEL[s.job]?.[0], txt = LABEL[s.job]?.[1], c = ink('bone'); if (s.job === 'keeper') { txt = RM.def.keeper.name + ': food'; ic = 'can'; c = RM.def.sign.colour; } if (s.job === 'guide') { txt = GUIDES[guideHere()]?.short; c = ink('acid'); } if (s.job === 'boxes') { if (S.boxes.length) txt += ` (${S.boxes.length})`; c = ink('amber'); } if (s.job === 'door' && SC.ROOM_DOORS.length) { txt = SC.ROOM_DOORS[0].label; ic = 'door'; c = ink('violet'); } if (s.job === 'backstage') { txt = BACK.label; ic = 'run'; c = ink('red'); } if (!txt || !front || x < -30 || x > W + 30 || y > H - 110) continue; out.push({ id: 'r:' + s.job, x: Math.max(52, Math.min(W - 52, x)), y: Math.max(y, 186), cls: 'place', colour: c, html: memo('r' + s.job + txt + RM.id, () => (ic ? [UI.icon(ic), txt] : [txt])) }); } return out; }
