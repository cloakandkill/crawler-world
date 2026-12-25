/* =====================================================================
   A VISIT: being somewhere else than where you really are.
                                          guide: docs/PARTY-TELEPORT.md
   S.trip (in the save, only while you're away):
     host, name    whose place · at  when it began · door  { lat, lon, room }: the Safe Room you came out of
     number        the floor you're on there
     home          [lat, lon]: where you were standing · gps  whether you walk for real at home
     floor         your own floor, put away, when you visit another one
     out           you've stepped outside there
   While it's there, GPS never moves the hero (ME.away in js/walk.js).
   js/social/start.js fills in LINK; the screens are in js/ui/backstage.js.
   ===================================================================== */
import SET from '../../content/backstage.js'; import { S, save } from '../core/save.js'; import { ME } from '../walk.js';
/* what the online side offers: party() true when you're in one · list() · door(uid) · welcome(uid) · open() the party screen */
export const LINK = { on: false, party: () => false, list: () => [], door: async () => null, welcome: () => null, open: () => {} };
export const trip = () => S.trip || null;
export const text = (k, v = {}) => SET.words[k].replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
/* may I go to somebody on floor n? 'yes', 'visit' (another floor, one I've finished), 'deeper' or 'other' */
export function mayVisit(n, own = S.trip?.floor || S.floor) { if (n === own.number) return 'yes'; if (n > own.number && !own.cleared.includes(n)) return 'deeper'; return SET.otherFloors === 'cleared' && n >= 1 && (own.cleared.includes(n) || n < own.number) ? 'visit' : 'other'; }
/* the visit starts. Going on to the next one from there keeps your real home */
export function begin(mate) {
  const was = S.trip, own = was?.floor || S.floor, { lat, lon, room } = mate.door;
  S.trip = { host: mate.uid, name: mate.name, at: Date.now(), number: mate.floor, door: { lat, lon, room }, home: was?.home || [ME.lat, ME.lon], gps: was ? was.gps : ME.mode === 'gps', floor: null, out: false };
  if (mate.floor === own.number) S.floor = own;
  else { S.trip.floor = own; S.floor = { number: mate.floor, seed: own.seed, playDays: [], entered: Date.now(), cleared: own.cleared, goal: 99, walked: 0, patron: 99, room: { lat, lon }, found: true }; }   // goal and patron: this floor's to-do list and Patron Boxes were yours once already
  S.pos = [lat, lon]; ME.away = true; save(true); return S.trip;
}
/* over: your own floor comes back and GPS counts again. Gives back what the visit was; js/game.js puts the hero home */
export function end() { const t = S.trip; ME.away = false; if (!t) return null; if (t.floor) S.floor = t.floor; S.pos = [...t.home]; delete S.trip; save(true); return t; }
/* the game was closed during a visit: it goes on, unless it has been too long */
if (S.trip) { if (Date.now() - S.trip.at > SET.hours * 36e5 || !S.trip.door || !S.trip.home) end(); else ME.away = true; }
