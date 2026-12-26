/* =====================================================================
   CRAWLER WORLD: SOCIAL. The only file the game needs to import.
   Friends, chat, gifts, trades, parties, guilds, boards, votes, sharing where you are.
   How to join it to the game, and everything the game must offer: docs/SOCIAL.md
   ===================================================================== */
import { SOCIAL as D } from '../../content/social.js';
import { GUILDS as G } from '../../content/guilds.js';
import * as C from './core.js';
import * as FR from './friends.js';
import * as CH from './chat.js';
import * as NR from './near.js';
import * as MT from './mates.js';
import * as IT from './items.js';
import * as TR from './trade.js';
import * as PT from './party.js';
import * as GD from './guild.js';
import * as BD from './boards.js';
import * as VT from './votes.js';
import * as DU from './duel.js';
import * as RD from './raid.js';
import * as CA from './call.js';
import * as UI from './ui.js';

const F = C.F;
export function init(host) { F.H = host; UI.init(); FR.hooks.cut = (u) => TR.callOffWith(u); }
/* duels and party bosses need the game's fight stage. mayAsk() says when a small card may show */
export function useFights(game, mayAsk) { if (D.duel.on === false) return; DU.setGame(game); RD.setGame(game); DU.start.game = true; CA.setup(mayAsk); }
/* once somebody is signed in: db from js/net.js, their id */
export async function start(db, uid) {
  if (!D.on || F.on || !db || !uid) return; F.DB = db; F.UID = uid; await C.syncClock(); F.on = true;
  FR.start(); PT.startInvites(); PT.start(); if (G.on) GD.start(); TR.start(); BD.start(); VT.start(); NR.start(); if (DU.start.game) { DU.start(); C.every(1, RD.tick); }
  C.every(D.friends.heartbeatMinutes * 60, () => C.publish(true)); C.publish(true);
  C.every(20, () => { GD.autoJoin(); UI.badge(); }); const link = () => { if (!F.on) return; if (F.H.ready && !F.H.ready()) return setTimeout(link, 2000); FR.openedByLink(); GD.autoJoin(); }; setTimeout(link, 3500);
  if (!start.once) { start.once = true; document.addEventListener('visibilitychange', () => { if (!F.on) return; if (document.hidden) { NR.here(null, false); MT.here(null, false); return; } C.publish(true); CH.read(); TR.resume(); }); }
}
/* before signing out: take my place off the map and forget everything about this account */
export async function stop() {
  if (!F.on) return; await Promise.race([Promise.allSettled([NR.stopAll(), MT.stopAll(), BD.flush(), GD.earnFlush()]), new Promise((r) => setTimeout(r, 2500))]);
  F.on = false; CH.close(); F.subs.forEach((s) => { try { s.stop(); } catch (e) { } }); F.timers.forEach(clearInterval);
  Object.assign(F, { subs: [], timers: [], cards: {}, cardAt: {}, pairs: {}, blocks: [], blockedBy: [], invites: {}, party: null, partyId: null, guild: null, guildId: null, gchat: null, chestDocs: {}, asks: {}, trades: {}, favs: 0 });
  FR.reset(); TR.reset(); DU.reset(); RD.reset(); BD.forget(); C.forgetCard(); UI.badge();
}
/* the game's events ("fight.won" and so on, with their facts). facts.label = the name to show, like the boss's */
export function event(name, facts = {}) {
  if (!D.on || !F.on) return; try { BD.happened(name, facts); PT.happened(name, facts); GD.happened(name, facts); if (['floor.cleared', 'level.up'].includes(name)) C.publish(); } catch (e) { C.warn('event', e); }
}
/* what friends and the guild add: { xp: 0.1, gold: 0.03, heal: 0.15, viewers: 75 } */
export function perks() {
  if (!F.on) return {}; const out = {}; for (const p of [GD.perks(), PT.perks(), { viewers: F.favs * D.favorites.viewersPerFavorite }]) for (const [k, v] of Object.entries(p)) out[k] = Math.round(((out[k] || 0) + v) * 1000) / 1000; return out;
}
/* every second: where the hero is (or null) and whether somebody is really playing */
export const here = (pos, playing) => { NR.here(pos, playing); MT.here(pos, playing); };
export const visibleChanged = () => NR.changed();
export const around = () => (F.on ? NR.people() : []);
/* party members close by come first: their spot is exact, whatever their other switches say */
export const mapPeople = () => { if (!F.on) return []; const m = MT.onMap(); return [...m, ...NR.onMap().filter((p) => !m.some((q) => q.uid === p.uid))]; };
/* the way to a party member, for Backstage in Safe Rooms (js/systems/trip.js) */
export const mates = () => (F.on ? MT.list() : []);
export const mateDoor = (uid) => (F.on ? MT.door(uid) : Promise.resolve(null));
export const welcome = (uid) => MT.welcome(uid);
export const inParty = () => !!F.party && F.party.ids.length > 1;
export const openPerson = (uid) => UI.open('people', 'person', uid);
export const open = (tab) => UI.open(tab);
export const seen = () => UI.open('people', 'where');
export const close = () => UI.close();
export const isOpen = () => UI.isOpen();
export const badge = () => UI.count();
export const publish = () => C.publish();
export const savesChanged = () => (F.on ? IT.audit() : null);   // after loading another save
export const fanVote = (options) => VT.begin(options);
export const online = () => F.on;
