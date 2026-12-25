/* =====================================================================
   WHO HAS NOTICED YOU, AND WHAT THEY DO ABOUT IT   guide: docs/TEMPERS.md
   Runs every frame on the map. It moves monsters and announces things; it
   draws nothing (that is js/ui/hunt-ui.js and js/view/sense.js).

   A monster is in one state at a time (m.ag.s):
     idle    pottering about (js/floor.js, wander)
     look    has half noticed you: "?"
     alert   "!": sure of it, about to move. Your warning
     warn    telling you to leave its patch
     chase   after you     wait   about to follow you out of a fight
     search  lost sight of you, looking round     back   going home
     run     running from you     rest   out of breath, or cowering

   Only this phone's player counts: monsters live on each phone by itself, so
   nobody's chase ever pulls anything onto another player.
   ===================================================================== */
import SET from '../content/settings.js'; import D from '../content/stealth.js';
import { S } from './core/save.js'; import * as ST from './core/stats.js'; import { emit, on } from './core/events.js'; import { WM } from './map/worldmap.js'; import { ME } from './walk.js'; import { FL } from './floor.js'; import { L as LESSON } from './lessons.js'; import { temperOf, heroSpeed } from './flee.js'; import { clamp, dist, rand } from './util.js';

/* ---------- REAL STREETS COME FIRST ----------
   With GPS on, somebody is really walking there. These limits are here and not in content/ on purpose:
   content/stealth.js (`street`) can only make them gentler.
     speed, ofYours  whatever is after you is always slower than a stroll, and always slower than you, at any pace:
                     nobody is ever caught from behind, so there is nothing to run from
     hideSeconds     stand still this long and it has lost you. It stops as soon as you stop
     most            how many can be after you at once
   Also: how fast or far you walk is never looked at, monsters that run away stay where they are instead (nothing to run
   after), nobody pounces or follows you out of a fight, and above the vehicle speed everything stops. */
export const STREET = Object.freeze({ speed: 1, ofYours: .7, hideSeconds: 6, most: 2 });

export const AG = { sneaking: false, eye: { level: 0, state: 'hidden' }, peaceUntil: 0, runLeft: 0, chase: null };
let G = null; export const useGame = (g) => { G = g; };
const C = D.chases, onFoot = () => ME.mode === 'gps', AFTER = new Set(['chase', 'wait']), BUSY = new Set(['alert', 'warn', 'chase', 'wait', 'search', 'back', 'run', 'rest']);
const temper = (m) => temperOf(m.type), st = (m) => (m.ag ||= { s: 'idle', seen: 0, t: 0, look: Math.random() * .2 });
export const after = () => FL.monsters.filter((m) => m.ag && (AFTER.has(m.ag.s) || m.ag.s === 'search'));
export const hunted = () => FL.monsters.some((m) => m.ag && (AFTER.has(m.ag.s) || m.ag.s === 'alert' && m.ag.next === 'chase'));
export const deadly = (m) => m.level - S.hero.level >= D.levels.deadlyAbove;
/* peace for a while: nothing starts a chase */
export const peace = (seconds) => { AG.peaceUntil = Math.max(AG.peaceUntil, (G?.time || 0) + seconds); };
const settled = () => S.stats.won >= C.from.wins && !LESSON.hold && !LESSON.on && G.time > AG.peaceUntil;
const coming = () => FL.monsters.filter((m) => m.ag && (AFTER.has(m.ag.s) || m.ag.s === 'search' || (m.ag.s === 'alert' && m.ag.next === 'chase'))).length;
const room = (pack) => coming() < (onFoot() ? Math.min(D.street.most, STREET.most) : pack ? C.pack : C.most);

/* ---------- how easy you are to notice ---------- */
export function sneak(v = !AG.sneaking) { if (AG.sneaking === v) return; AG.sneaking = v; emit(v ? 'sneak.on' : 'sneak.off', { onFoot: onFoot() }); }
export function noticeable() {
  const K = D.sneak; let seen = D.looks[FL.def?.look] || 1, heard = 1; const add = (o) => { if (o) { seen *= o.seen ?? 1; heard *= o.heard ?? 1; } };
  for (const slot of ['head', 'body', 'back', 'hands']) add(D.gear[ST.byId(S.worn[slot])?.item]); add(D.people[S.hero.class]); add(D.people[S.hero.species]);
  if (AG.sneaking) { const k = ST.tired?.() ? .5 : 1; add({ seen: 1 + (K.seen - 1) * k, heard: 1 + (K.heard - 1) * k }); }
  if (ME.still > K.still.after) seen *= K.still.seen; if (ME.still > K.idle.after) seen *= K.idle.seen; const dex = 1 - clamp(((ST.stat?.('dexterity') ?? 4) - 4) * D.dexterity.quieter, -.2, D.dexterity.most);
  return { seen: seen * dex, heard: ME.moving ? heard * dex : 0 };   // moving or not. Never how fast
}
/* can one spot be seen from another? Walls block it; in a town, houses do */
const clearAt = (x, z) => (WM.maze ? WM.clearance(x, z) < 2.5 || WM.isOpen(x, z) : WM.free(x, z));
export function inSight(ax, az, bx, bz) { const d = dist(ax, az, bx, bz), n = Math.min(18, Math.ceil(d / 5)); for (let i = 1; i < n; i++) if (!clearAt(ax + (bx - ax) * i / n, az + (bz - az) * i / n)) return false; return true; }
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/* 0 = nothing, 1 = sees you clearly, in between = hears you */
function perceive(m, T, d, me) {
  if (T.feels && d < T.feels) return 1; const far = T.sight * me.seen;
  if (d < far && (T.angle >= 360 || Math.abs(turn(Math.atan2(ME.x - m.x, ME.z - m.z) - (m.face || 0))) < T.angle * Math.PI / 360 || d < 5) && inSight(m.x, m.z, ME.x, ME.z)) return .5 + .5 * (1 - d / far);
  return d < T.hearing * me.heard ? .4 : 0;
}

/* ---------- moving ---------- */
function go(m, x, z, speed, dt) { const d = dist(m.x, m.z, x, z), s = Math.min(d, speed * dt); if (d > .05) { m.face = Math.atan2(x - m.x, z - m.z); m.x += (x - m.x) / d * s; m.z += (z - m.z) / d * s; } m.moving = speed > .05 && d > .05; m.pace = speed; return d - s; }
const lookAt = (m, x = ME.x, z = ME.z) => { m.face = Math.atan2(x - m.x, z - m.z); };
/* where you've been, so something that lost sight of you can follow your steps */
const TRAIL = { list: [], n: 0 };
function drop(x, z) { const l = TRAIL.list[TRAIL.list.length - 1]; if (l && dist(l[0], l[1], x, z) < 4) return; TRAIL.list.push([x, z]); TRAIL.n++; if (TRAIL.list.length > 120) TRAIL.list.shift(); }
const step = (n) => TRAIL.list[n - (TRAIL.n - TRAIL.list.length)];
ME.onShift.push((dx, dz) => { for (const p of TRAIL.list) { p[0] += dx; p[1] += dz; } for (const m of FL.monsters) if (m.ag?.lx != null) { m.ag.lx += dx; m.ag.lz += dz; } if (last) { last[0] += dx; last[1] += dz; } });
/* how fast it comes at you, in metres a second */
export function chaseSpeed(m) { const T = temper(m), up = C.getsGoing ? clamp(.55 + .45 * m.ag.t / C.getsGoing, .55, 1) : 1; return onFoot() ? Math.min(1, T.speed) * Math.min(D.street.speed, STREET.speed, ME.speed * Math.min(D.street.ofYours, STREET.ofYours)) : T.speed * up * SET.walk.tapSpeed; }

/* ---------- changing state ---------- */
function set(m, s, extra) { const a = st(m); a.s = s; a.t = 0; if (extra) Object.assign(a, extra); m.held = s !== 'idle'; if (m.boss) m.away = ['chase', 'search', 'back'].includes(s); m.moving = false; m.tx = null; }
const facts = (m) => ({ monster: m.type, levelGap: m.level - S.hero.level, temper: temper(m).is, boss: !!m.boss, onFoot: onFoot() });
function notice(m, T) {
  const scared = !T.brave && S.hero.level - m.level >= D.levels.scaredBelow, does = scared && T.does !== 'ignore' ? 'run' : T.does; let next = { ignore: null, chase: 'chase', warn: 'warn', run: onFoot() ? 'rest' : 'run' }[does];
  if ((next === 'chase' || next === 'warn') && (!settled() || !room() || st(m).calmUntil > G.time)) next = null; if (!next) { st(m).seen = .95; return; }
  set(m, 'alert', { next, for: T.alert }); lookAt(m); emit('monster.noticed', { ...facts(m), does });
  if (T.calls) for (const o of FL.monsters) if (o !== m && o.type === m.type && !o.practice && !BUSY.has(st(o).s) && dist(o.x, o.z, m.x, m.z) < T.calls && (next !== 'chase' || room(true))) { o.ag.seen = 1; set(o, 'alert', { next, for: T.alert + rand(.2, .6) }); lookAt(o); }
}
function startChase(m) { const first = !after().length; set(m, 'chase', { step: TRAIL.n - 1, blind: 0, lx: ME.x, lz: ME.z, seen: 1 }); if (first) { AG.chase = { at: G.time }; AG.runLeft = D.run.seconds; if (!onFoot()) sneak(false); emit('chase.started', facts(m)); } }
/* it gives up. how: 'sight', 'far', 'tired', 'home', 'still', 'time', 'room' */
function giveUp(m, how) { const was = after().includes(m); set(m, how === 'gone' ? 'idle' : 'back', { calmUntil: G.time + C.leaveAlone, seen: 0, again: 0 }); if (was && !after().length) chaseOver(how, m); }
function chaseOver(how, m) { peace(onFoot() ? D.street.betweenSeconds : C.betweenSeconds); const seconds = Math.round(G.time - (AG.chase?.at ?? G.time)); AG.chase = null; if (how !== 'gone') emit('chase.lost', { ...facts(m), how, seconds }); }
/* everybody forgets you. No event: use it when the game itself ends the chase */
export function forget() { for (const m of FL.monsters) if (m.ag && m.ag.s !== 'idle') { set(m, dist(m.x, m.z, m.hx ?? m.x, m.hz ?? m.z) > 3 ? 'back' : 'idle', { seen: 0, calmUntil: G.time + C.leaveAlone }); } AG.chase = null; AG.eye = { level: 0, state: 'hidden' }; ME.pace = 1; }

/* ---------- every frame ---------- */
let last = null, nap = 0;
export function tick(dt) {
  if (!G.playing()) { nap = .8; for (const m of FL.monsters) if (m.held) m.moving = false; return; } nap -= dt; const foot = onFoot(), now = G.time;
  /* a jump (back to your real position, a restart): nobody can follow that */
  const moved = last ? dist(last[0], last[1], ME.x, ME.z) : 0; last = [ME.x, ME.z]; if (moved > 60) { TRAIL.list = []; TRAIL.n = 0; forget(); } drop(ME.x, ME.z);
  if (!foot) { const run = after().length > 0 && AG.runLeft > 0 && !ST.tired?.(); ME.pace = AG.sneaking ? D.sneak.pace : run ? D.run.faster + heroSpeed() - 1 : 1; if (run && moved) AG.runLeft -= dt; if (moved && moved < 60) { if (AG.sneaking) ST.tire?.(moved / 100 * D.sneak.stamina, 'sneaking'); else if (run) ST.tire?.(moved / 100 * D.run.stamina, 'running'); } } else ME.pace = 1;
  const me = noticeable(); let eye = 0, state = 'hidden'; const say = (l, s) => { if (l > eye) { eye = l; state = s; } };
  for (const m of [...FL.monsters]) {
    if (m.practice || m.easy) continue; const T = temper(m), a = st(m), d = dist(m.x, m.z, ME.x, ME.z); m.hx ??= m.x; m.hz ??= m.z; m.face ??= rand(0, 6.28); a.t += dt;
    if (d > 150 && !BUSY.has(a.s)) { a.seen = 0; if (a.s !== 'idle') set(m, 'idle'); continue; }
    /* five times a second: eyes and ears */
    a.look -= dt; if (a.look <= 0) { a.look += .2; if (a.look < 0) a.look = .2; const p = a.calmUntil > now && !AFTER.has(a.s) && a.s !== 'search' ? 0 : perceive(m, T, d, me), slow = (foot ? D.street.notice : 1) * (AG.sneaking ? D.sneak.slower : 1); a.sees = p > .45; a.seen = clamp(a.seen + (p ? .2 * (.6 + 1.6 * p) / (T.notice * slow) : -.2 / 2.2), 0, 1); }
    switch (a.s) {
      case 'idle': case 'look':
        if (a.seen > .3) { if (a.s === 'idle') set(m, 'look'); lookAt(m); if (a.seen >= 1) notice(m, T); } else if (a.s === 'look' && a.seen < .05) set(m, 'idle'); if (a.seen > .1) say(a.seen * .8, 'seen'); break;
      case 'alert': lookAt(m); say(.95, a.next === 'warn' ? 'warned' : a.next === 'chase' ? 'hunted' : 'seen'); if (a.t >= a.for) { if (a.next === 'chase') startChase(m); else { set(m, a.next); if (a.next === 'warn') emit('monster.warned', facts(m)); } } break;
      case 'warn': { const off = dist(m.hx, m.hz, ME.x, ME.z); lookAt(m); say(.9, 'warned'); if (off > T.ground + 6 || (foot && ME.still >= hide())) giveUp(m, 'gone'); else if (a.t > T.warns * (foot ? D.street.warns : 1)) { if (room() && settled()) startChase(m); else giveUp(m, 'gone'); } break; }
      case 'wait': lookAt(m); say(1, 'hunted'); if (a.t > D.leave.headStart) startChase(m); break;
      case 'chase': say(1, 'hunted'); chase(m, T, a, d, dt, foot); break;
      case 'search': { say(.7, 'searching'); if (a.sees && a.seen > .7 && (a.again || 0) < 1) { a.again = (a.again || 0) + 1; const again = a.again; startAgain(m); a.again = again; break; } if (a.lx != null && !foot && go(m, a.lx, a.lz, T.speed * SET.walk.tapSpeed * .5, dt) > 1) { a.t = 0; if ((a.walk = (a.walk || 0) + dt) > 6) a.lx = null; } else { m.moving = false; m.face += dt * 1.8 * (Math.sin(now * 1.3) > 0 ? 1 : -1); if (a.t > C.searchSeconds) giveUp(m, a.how || 'sight'); } break; }
      case 'back': if (go(m, m.hx, m.hz, foot ? 1.6 : C.backSpeed * SET.walk.tapSpeed, dt) < .5) { m.moving = false; set(m, 'idle'); } break;
      case 'run': if (a.t > T.keeps || d > T.sight * 1.5 || foot) set(m, 'rest', { until: 3.5 }); else flee(m, T, a, dt); break;
      case 'rest': m.moving = false; if (!foot || a.until) { if (a.t > (a.until || 3)) set(m, 'idle', { seen: .2, until: 0, calmUntil: now + 6 }); } else { m.face = Math.atan2(m.x - ME.x, m.z - ME.z); if (a.t > T.keeps) set(m, 'idle', { seen: .2, calmUntil: now + 12 }); } break;
    }
  }
  if (!after().length && AG.chase) AG.chase = null; AG.eye = { level: eye, state };
}
const hide = () => Math.min(D.street.hideSeconds, STREET.hideSeconds);
const startAgain = (m) => { set(m, 'chase', { step: TRAIL.n - 1, blind: 0, seen: 1 }); };
function chase(m, T, a, d, dt, foot) {
  const seconds = G.time - (AG.chase?.at ?? G.time), v = chaseSpeed(m);
  if (foot) {   // real streets: it comes at a dawdle, stops when you stop, and the clock ends it, never the distance
    if (ME.still >= hide()) return giveUp(m, 'still'); if (seconds > D.street.keeps) return giveUp(m, 'time');
    if (!ME.moving) { lookAt(m); m.moving = false; return; } go(m, ME.x, ME.z, v, dt); if (d < C.catchMetres && nap <= 0) caught(m, T); return;
  }
  if (d > C.losesAt) return giveUp(m, 'far'); if (a.t > T.keeps) return giveUp(m, 'tired'); if (T.leash && dist(m.x, m.z, m.hx, m.hz) > T.leash) return giveUp(m, 'home');
  if (a.sees) { a.blind = 0; a.lx = ME.x; a.lz = ME.z; a.step = TRAIL.n - 1; go(m, ME.x, ME.z, v, dt); }
  else { a.blind += dt; const p = a.blind < T.follows && step(a.step); if (!p) { set(m, 'search', { how: 'sight', walk: 0, seen: .5 }); return; } if (go(m, p[0], p[1], v, dt) < 1.5 && a.step < TRAIL.n - 1) a.step++; a.lx = p[0]; a.lz = p[1]; }
  for (const o of FL.monsters) if (o !== m && o.ag?.s === 'chase') { const q = dist(o.x, o.z, m.x, m.z); if (q < 5 && q > .01) { m.x += (m.x - o.x) / q * dt * 6; m.z += (m.z - o.z) / q * dt * 6; } }   // shoulder to shoulder, not inside each other
  if (d < C.catchMetres && nap <= 0) caught(m, T);
}
/* runs along whatever is open, away from you */
function flee(m, T, a, dt) {
  const v = T.speed * SET.walk.tapSpeed * .8; a.turn = (a.turn ?? 0) - dt; if (a.turn <= 0 || a.dir == null) { a.turn = .35; const w = Math.atan2(m.x - ME.x, m.z - ME.z); a.dir = [0, .5, -.5, 1, -1, 1.6, -1.6].map((o) => w + o).find((r) => [5, 11].every((k) => clearAt(m.x + Math.sin(r) * k, m.z + Math.cos(r) * k))); if (a.dir == null) return set(m, 'rest', { until: 3.5 }); }
  go(m, m.x + Math.sin(a.dir) * 9, m.z + Math.cos(a.dir) * 9, v, dt); m.hx = m.x; m.hz = m.z;
}
function caught(m, T) { const foot = onFoot(), gang = after().filter((o) => o !== m && dist(o.x, o.z, m.x, m.z) < 30).length; emit('chase.caught', facts(m)); G.caught(m, !foot && (T.catches === 'pounce' || gang) ? 'pounce' : null); }

/* ---------- striking first ---------- */
export const unaware = (m) => !m.practice && !m.easy && !!m.ag && ['idle', 'look', 'back', 'rest'].includes(m.ag.s) && m.ag.seen < .6;
/* how close you must be to start a fight with it. Sneaking up by tapping goes on until you're near enough for an ambush */
export const reachOf = (m) => (m.type && !m.practice && AG.sneaking && !onFoot() && unaware(m) ? D.ambush.withinMetres : G.reach);
/* 'ambush' if it doesn't see this coming, 'soon' if standing still a moment longer (GPS) would make it one */
export function opening(m) { if (!AG.sneaking || !unaware(m)) return null; if (!onFoot()) return dist(m.x, m.z, ME.x, ME.z) <= D.ambush.withinMetres + 2 ? 'ambush' : null; return ME.still >= D.ambush.standStill ? 'ambush' : 'soon'; }

/* ---------- after a fight. true = it stays on the map, because it's coming after you ---------- */
export function fightOver(m, result, hurt) {
  if (AG.chase) peace(onFoot() ? D.street.betweenSeconds : C.betweenSeconds); forget(); peace(result === 'lost' ? C.restSeconds.defeat : C.restSeconds.fight); if (result !== 'fled' || m.boss || m.easy || m.practice) return false; const T = temper(m);
  if (!T.pursues || onFoot() || !settledForPursuit() || (m.pursued || 0) >= D.leave.pursuits) return false; m.pursued = (m.pursued || 0) + 1; m.hurt = hurt; set(m, 'wait', { seen: 1, calmUntil: 0 }); AG.chase = { at: G.time + D.leave.headStart }; return true;
}
const settledForPursuit = () => S.stats.won >= C.from.wins && !LESSON.hold && !LESSON.on;

on('saferoom.entered', () => { if (!G) return; const a = after(); if (a.length) chaseOver('room', a[0]); forget(); }); on('saferoom.left', () => peace(C.restSeconds.room)); on('floor.entered', () => { AG.chase = null; peace(C.restSeconds.floor); }); on('walk.tooFast', () => { if (G) forget(); }); on('walk.resumed', () => peace(C.restSeconds.tooFast));
