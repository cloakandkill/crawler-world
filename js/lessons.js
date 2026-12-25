/* =====================================================================
   THE GAME GUIDE'S LESSONS. Reads content/guides.js and plays the steps:
   the guide says a thing, you do it, the event ticks it off.
   ===================================================================== */
import GUIDES from '../content/guides.js'; import { S, save } from './core/save.js'; import { on, emit } from './core/events.js'; import * as UI from './ui/ui.js'; import { giveBox } from './systems/loot.js'; import { allFit, wait } from './util.js'; import { hush as quietShow } from './systems/show.js';
export const guideOf = (floor) => Object.keys(GUIDES).find((k) => GUIDES[k].floor === floor) || Object.keys(GUIDES).filter((k) => S.guide.met.includes(k)).pop() || null;
export const L = { on: null, step: null, goal: null, token: 0 };
let G = null; export const useGame = (g) => { G = g; };
const already = { gear: () => Object.values(S.worn).some(Boolean), box: () => S.opened > 0 };
export const allDone = (id) => GUIDES[id].lessons.every((l) => S.guide.done.includes(l.id));
/* first meeting: hello, then every lesson not done yet */
export async function meet(id) {
  const D = GUIDES[id], my = ++L.token; if (!S.guide.met.includes(id)) { await UI.remark(D.heckle, 4.6); if (my !== L.token) return; S.guide.met.push(id); save(); emit('guide.met', { guide: id }); const r = await UI.guideSay(id, D.hello, { next: 'Right you are', skip: true }); if (r === 'skip') return skipAll(id); if (my !== L.token) return; }
  for (const l of D.lessons) { if (S.guide.done.includes(l.id)) continue; const r = await play(id, l.id, my); if (r === 'skip') return skipAll(id); if (r === 'gone') return; } if (my === L.token && !S.guide.bye?.[id]) { (S.guide.bye ||= {})[id] = 1; save(); await UI.guideSay(id, D.bye, { next: 'Thanks, ' + D.short }); }
}
async function skipAll(id) { L.on = L.step = L.goal = null; ++L.token; UI.glow(null); for (const l of GUIDES[id].lessons) if (!S.guide.done.includes(l.id)) S.guide.done.push(l.id); save(); emit('guide.skipped', { guide: id }); G.dropPractice(); await UI.guideSay(id, GUIDES[id].skip, { next: 'Bye' }); }
export async function play(id, lessonId, token) {
  const my = token || ++L.token, l = GUIDES[id].lessons.find((x) => x.id === lessonId), again = !token; L.on = lessonId;
  for (let i = 0; i < l.steps.length; i++) { const s = l.steps[i];
    if (s.already && !again && already[s.already]()) continue; if (!s.inFight) await clear(my); if (my !== L.token) return 'gone'; quietShow(8); let hit = null; const done = s.until ? new Promise((ok) => { const off = on(s.until, (f) => { if (allFit(f, s.if)) { off(); hit = true; ok('did'); } }); }) : null;
    if (s.do?.spawn) G.practice(s.do.spawn, s.do.level || 1, s.do.easy); if (s.do?.give) giveBox(s.do.give, GUIDES[id].short); if (again && s.glow === 'boxes' && !S.boxes.length) giveBox(['adventurer', 'bronze'], 'From ' + GUIDES[id].short); L.step = s; UI.glow(s.glow || null); L.goal = s.goal ? { text: s.goal, point: s.do?.point || (s.do?.spawn || s.inFight ? 'practice' : null) } : null;
    if (s.do?.point) setTimeout(() => G.lookAtGoal(), 300);
    if (s.inFight) { let off; const lost = new Promise((ok) => { off = on('fight.lost', () => ok('lost')); }), r = await Promise.race([done, lost, gone(my)]); off(); if (r === 'gone') return 'gone'; if (r === 'lost') i -= 2; continue; }
    const said = UI.guideSay(id, s.say, { next: s.until ? null : 'Next', skip: true }), r = await Promise.race([said.then((x) => x === 'shown' ? new Promise(() => {}) : x), done || new Promise(() => {}), gone(my)]); if (UI.guideUp()) UI.hush(); if (r === 'skip' || r === 'gone') { L.goal = null; UI.glow(null); return r; }
  }
  L.goal = null; L.on = L.step = null; UI.glow(null); if (!S.guide.done.includes(lessonId)) S.guide.done.push(lessonId); save(); emit('guide.lesson', { guide: id, lesson: lessonId }); return 'done';
}
const gone = async (my) => { while (my === L.token) await wait(.5); return 'gone'; };
/* wait until no menu, fight or banner is in the way */
const clear = async (my) => { await wait(.5); while (my === L.token && (UI.anyOpen() || document.getElementById('banner'))) await wait(.25); };
/* the words shown while you choose your first move */
export const coach = (id) => { const s = GUIDES[id].lessons.flatMap((l) => l.steps).find((x) => x.inFight); return s ? { id, pick: s.say } : null; };
