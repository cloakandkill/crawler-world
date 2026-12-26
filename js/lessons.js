/* =====================================================================
   THE GAME GUIDE'S LESSONS. Reads content/guides.js and plays the steps:
   the guide says a thing, you do it, the event ticks it off. The guide
   lives in the Safe Rooms of their floor and only talks there.
   Where you are in a lesson is saved (S.guide.at), so a reload carries on
   from that step. A fight already won stays won.
   ===================================================================== */
import GUIDES from '../content/guides.js'; import { S, save } from './core/save.js'; import * as ST from './core/stats.js'; import { on, emit } from './core/events.js'; import * as UI from './ui/ui.js'; import { giveBox } from './systems/loot.js'; import { allFit, wait } from './util.js'; import { hush as quietShow } from './systems/show.js';
export const guideOf = (floor) => Object.keys(GUIDES).find((k) => GUIDES[k].floor === floor) || null;
export const L = { hold: false, on: null, step: null, id: null, token: 0, again: 0 };
let G = null; export const useGame = (g) => { G = g; };
const already = { gear: () => Object.values(S.worn).some(Boolean), box: () => S.opened > 0, visible: () => S.settings.visible != null, points: () => Object.values(S.hero.points || {}).some(Boolean), species: () => !!S.hero.species, class: () => !!S.hero.class };
/* a lesson with `needs` waits until the game has that (G.has.players = other players are live) */
export const ready = (l) => !l.needs || (l.needs === 'points' ? ST.pointsAll() > 0 : !!G?.has?.[l.needs]); const open = (l) => ready(l) && !S.guide.done.includes(l.id) && !(l.steps.length === 1 && l.steps[0].already && already[l.steps[0].already]());
export const allDone = (id) => !GUIDES[id].lessons.some(open); const next = (id) => GUIDES[id].lessons.find(open);
/* the to-do line while the guide has something for you */
export function goal() {
  const id = guideOf(S.floor.number); if (!id) return null; const n = GUIDES[id].short, back = { text: `Go back to ${n}`, point: 'safeRoom', inside: 'guide' }, s = L.step; if (!S.guide.met.includes(id)) return L.on && G.inRoom() ? { text: `Listen to ${n}`, point: 'safeRoom', inside: 'guide' } : { text: `Find ${n} in the Safe Room`, point: 'safeRoom', inside: 'guide' };
  if (L.on && s) { if (s.inFight || s.outside) return { text: s.goal, point: 'practice' }; if (!G.inRoom()) return back; return { text: s.goal || `Listen to ${n}`, point: 'safeRoom', inside: s.goal ? s.point || (s.glow ? 'none' : 'guide') : 'none' }; } if (L.on) return G.inRoom() ? null : back; const l = next(id); return l && !l.must ? back : null;
}
const free = () => G.inRoom() && !UI.anyOpen() && !UI.cutting() && !G.fighting && !document.getElementById('banner');
/* the guide says it, and says it again if a menu, a fight or the street got in the way */
async function tell(id, text, o, alive) {
  for (;;) {
    while (alive() && !free()) await wait(.25); if (!alive()) return 'over'; const n = L.again;
    const said = UI.guideSay(id, text, o), away = (async () => { do await wait(.3); while (alive() && UI.guideUp() && L.again === n && G.inRoom()); return 'away'; })(), r = await Promise.race([said.then((x) => (x === 'shown' ? new Promise(() => {}) : x)), away]); if (r !== 'away') return r; if (!G.inRoom() && UI.guideUp()) UI.hush(); await wait(.4);
  }
}
/* tapping the guide in the middle of a lesson: say that again */
export const nudge = () => { L.again++; };
/* first meeting: hello, then every lesson not done yet */
export async function meet(id) {
  const D = GUIDES[id], my = ++L.token, mine = () => my === L.token; L.id = id; L.on = 'hello'; L.step = null; if (!S.guide.met.includes(id)) { while (mine() && !free()) await wait(.3); await UI.remark(D.heckle, 4.6); if (!mine()) return; const r = await tell(id, D.hello, { next: 'Hello', skip: true }, mine); if (!mine()) return; S.guide.met.push(id); L.hold = false; save(); emit('guide.met', { guide: id }); if (r === 'skip') return skipAll(id); }
  for (let l = next(id); l; l = next(id)) { const r = await play(id, l.id, my); if (r === 'skip') return skipAll(id); if (r === 'gone') return; } if (mine() && !S.guide.bye?.[id]) { (S.guide.bye ||= {})[id] = 1; save(); await tell(id, D.bye, { next: 'Thanks, ' + D.short }, mine); } if (mine()) L.on = L.step = null;
}
async function skipAll(id) { const my = ++L.token; L.hold = false; L.on = L.step = null; UI.glow(null); for (const l of GUIDES[id].lessons) if (!l.must && !S.guide.done.includes(l.id)) { S.guide.done.push(l.id); dropAt(id, l.id); } (S.guide.bye ||= {})[id] = 1; save(); emit('guide.skipped', { guide: id }); G.dropPractice(); await UI.guideSay(id, GUIDES[id].skip, { next: 'Bye' }); const l = next(id); if (l && my === L.token) { L.on = l.id; await play(id, l.id, my); } }
export async function play(id, lessonId, token) {
  const my = token || ++L.token, mine = () => my === L.token, l = GUIDES[id].lessons.find((x) => x.id === lessonId), again = !token; L.id = id; L.on = lessonId; L.hold = false;
  for (let i = again ? 0 : savedStep(id, l); i < l.steps.length; i++) { const s = l.steps[i]; if (!again) keepAt(id, lessonId, i);
    if (s.already && !again && already[s.already]()) continue; let hit = false; const done = s.until ? new Promise((ok) => { const off = on(s.until, (f) => { if (allFit(f, s.if)) { off(); hit = true; ok('did'); } }); }) : null;
    L.step = s; if (!s.inFight && !s.outside) { await wait(.4); while (mine() && !hit && !free()) await wait(.25); } if (!mine()) return 'gone'; if (hit || (s.already && !again && already[s.already]())) continue; quietShow(8);
    if (s.do?.spawn) G.practice(s.do.spawn, s.do.level || 1, s.do.easy); if (s.do?.give && (again || !S.guide.at[spot(id, lessonId)][1])) { giveBox(s.do.give, GUIDES[id].short); if (!again) keepAt(id, lessonId, i, 1); } if (again && s.point === 'boxes' && !S.boxes.length) giveBox(['adventurer', 'bronze'], 'From ' + GUIDES[id].short); UI.glow(s.glow || null);
    if (s.inFight) { let off; const lost = new Promise((ok) => { off = [on('fight.lost', () => ok('lost')), on('fight.fled', () => ok('lost'))]; }), r = await Promise.race([done, lost, gone(mine)]); off.forEach((f) => f()); if (r === 'gone') return 'gone'; if (r === 'lost') i -= 2; continue; }
    /* a step with a screen: the guide says it, you press the button, the screen opens. Close it without choosing and the guide waits */
    if (s.screen) { const q = await Promise.race([tell(id, s.say, { next: s.button || 'Show me' }, mine), gone(mine)]); if (!mine() || q === 'gone' || q === 'over') return 'gone'; const got = await G.screens[s.screen]?.({ guide: id, again }); if (!mine()) return 'gone'; if (got || hit) continue; if (again) { L.on = L.step = null; return 'done'; } i--; await wait(1.2); continue; }
    let live = true; const r = await Promise.race([tell(id, s.say, { next: s.until ? null : 'Next', skip: !s.choose, choices: s.choose?.options }, () => live && mine()), done || new Promise(() => {}), gone(mine)]); live = false; if (UI.guideUp()) UI.hush(); if (!mine() || r === 'gone' || r === 'over') return 'gone'; if (r === 'skip') { UI.glow(null); if (again) { L.on = L.step = null; ++L.token; G.dropPractice(); return 'done'; } return r; }
    if (s.choose) { S.settings[s.choose.set] = r; save(true); emit(s.choose.set + '.changed', { [s.choose.set]: r }); const a = s.choose.after?.[String(r)]; if (a) await tell(id, a, { next: 'Right' }, mine); }
  }
  UI.glow(null); if (!S.guide.done.includes(lessonId)) S.guide.done.push(lessonId); if (!again) dropAt(id, lessonId); save(); emit('guide.lesson', { guide: id, lesson: lessonId }); if (again) L.on = L.step = null; return 'done';
}
/* ---------- your place in a lesson: S.guide.at = { 'maude.fighting': [step, 1 once its box was given, fights won so far] } ---------- */
const spot = (id, lesson) => id + '.' + lesson, keepAt = (id, lesson, i, gave = 0) => { const at = (S.guide.at ||= {}), k = spot(id, lesson); if (at[k]?.[0] === i && at[k][1] >= gave) return; at[k] = [i, gave, S.stats.won]; save(true); }, dropAt = (id, lesson) => { if (S.guide.at) delete S.guide.at[spot(id, lesson)]; };
/* the step to begin with. Half a fight can't be saved: back to the step that brings the monster, unless you'd just won it */
function savedStep(id, l) { const at = S.guide.at?.[spot(id, l.id)]; let i = Math.min(at?.[0] || 0, l.steps.length - 1); if (l.steps[i].inFight && S.stats.won > at[2] && l.steps[i + 1]) i++; while (i > 0 && l.steps[i].inFight) i--; return i; }
/* the game was opened again. Were you sent out on the street? Then that goes on right here, without asking the guide first (js/game.js) */
export function carryOn() { const id = guideOf(S.floor.number), l = id && S.guide.met.includes(id) && !L.on && next(id); if (!l || !S.guide.at?.[spot(id, l.id)] || !l.steps[savedStep(id, l)].outside) return false; meet(id); return true; }
const gone = async (mine) => { while (mine()) await wait(.5); return 'gone'; };
/* the words shown while you choose your first move */
export const coach = (id) => { const s = GUIDES[id].lessons.flatMap((l) => l.steps).find((x) => x.inFight); return s ? { id, pick: s.say } : null; };
