/* =====================================================================
   DEVMODE: starts it, and D, what every tool gets        guide: docs/DEVMODE.md
   Only loaded once devmode is open. The menu is panel.js, the drawings over
   the map are overlay.js, the tools are in tools/.
   ===================================================================== */
import * as THREE from 'three'; import CONF from '../../content/devmode.js'; import SET from '../../content/settings.js'; import MONSTERS from '../../content/monsters.js'; import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import ACH from '../../content/achievements.js'; import FLOORS from '../../content/floors/index.js'; import GUIDES from '../../content/guides.js'; import ROOMS from '../../content/safe-rooms.js'; import LOOKS from '../../content/looks.js'; import LINES from '../../content/showrunner.js'; import CLASSES from '../../content/classes.js'; import SPECIES from '../../content/species.js'; import SPELLS from '../../content/spells.js'; import STATS from '../../content/stats.js'; import VIEWERS from '../../content/viewers.js'; import GOLD from '../../content/gold.js';
import { S, save } from '../core/save.js'; import * as ST from '../core/stats.js'; import { emit, on } from '../core/events.js'; import { gold, addGold } from '../systems/gold.js'; import { viewers } from '../systems/show.js'; import * as CA from '../systems/classes.js'; import * as GI from '../systems/gifts.js'; import { WM } from '../map/worldmap.js'; import { onStreet } from '../map/path.js'; import { around } from '../map/places.js'; import { ME } from '../walk.js'; import * as W from '../walk.js'; import * as UI from '../ui/ui.js'; import { sfx } from '../audio.js'; import { dist, wait } from '../util.js';
import { DEV, setDev, testing, testOnline } from './flag.js'; import { CH, dirty, endFight, tuneFight, rested } from './cheats.js'; import * as SV from './saves.js'; import { FILES } from './tools/index.js'; import * as PANEL from './panel.js'; import * as LOOK from './overlay.js'; import * as REP from './report.js'; import * as CLOCK from './clock.js';
let D = null, ready = null;

export async function start(game, how = {}) {
  ready ||= setup(game); await ready; if (how.boot) return resume(); PANEL.chip(D); if (how.first) dirtyGuard(); PANEL.open(D, how.first ? { tab: 'saves', first: true } : {});
}
/* online play in the real save: listen in, so made-up things can be kept out of it (guard.js) */
async function dirtyGuard() { if (testing()) return; for (let i = 0; i < 90; i++) { const db = D.game.social?.net?.db; if (db) return (await import('./guard.js')).arm(db); await wait(2); } }

async function setup(game) {
  document.head.append(UI.el('link', { rel: 'stylesheet', href: 'css/dev.css' })); REP.listen();
  const { g } = game;
  D = {
    game, g, S, save, ST, ME, W, WM, UI, SV, CA, GI, CH, THREE, emit, on, sfx, wait, dist, gold, addGold, viewers, dirty, endFight, rested, testing, testOnline, DEV, setDev, LOOK, REP, CLOCK, PANEL, CONF, world: game.world, F: game.F, FL: game.FL, LT: game.LT, LS: game.LS, RO: game.RO, RM: game.RM, SC: game.SC, SY: game.SY, AG: game.AG, CU: game.CU, tools: [],
    C: { SET, MONSTERS, ITEMS, LOOT, ACH, FLOORS, GUIDES, ROOMS, LOOKS, LINES, CLASSES, SPECIES, SPELLS, STATS, VIEWERS, GOLD },
    say: (t, s) => UI.toast(t, s), view: game.view,
    mode: () => (ME.mode === 'gps' ? 'gps' : 'tap'),
    /* ---- getting somewhere the tool can work ---- */
    /* closes every menu and leaves the room. Resolves once you're on the map */
    async toMap() { PANEL.close(); for (const s of document.querySelectorAll('.sheet')) if (s.id !== 'start') s.remove(); for (let i = 0; i < 80; i++) { if (game.view() === 'map' && !UI.cutting() && !g.fighting && !document.querySelector('#floorcard')) return true; if (game.view() === 'room' && !UI.cutting()) await g.leaveRoom(); await wait(.1); } return game.view() === 'map'; },
    /* wherever you are is fine, as long as nothing covers it */
    async toMapOrRoom() { PANEL.close(); for (const s of document.querySelectorAll('.sheet')) if (s.id !== 'start') s.remove(); for (let i = 0; i < 80 && (UI.cutting() || document.querySelector('#floorcard') || !['map', 'room'].includes(game.view())); i++) await wait(.1); },
    /* into a Safe Room: any kind by id, or whichever is nearest */
    async toRoom(id) { PANEL.close(); if (game.view() === 'room' && (!id || D.RM.id === id)) return true; if (!await D.toMap()) return false; const p = !id && D.F.target('safeRoom'); D.LS.L.hold = false; await game.enterRoom(p || { kind: ROOMS[id]?.settlement ? 'settlement' : 'safeRoom', key: 'dev', id: 'p:dev', name: 'Safe Room', room: id || Object.keys(ROOMS).find((k) => ROOMS[k].floors.includes(S.floor.number)) || Object.keys(ROOMS)[0], lat: ME.lat, lon: ME.lon, x: ME.x, z: ME.z, d: 0 }); return game.view() === 'room'; },
    /* be somewhere at once. Tapping takes over from GPS until "Back to me" */
    go(lat, lon) { D.from ||= [ME.lat, ME.lon]; if (ME.mode === 'gps') ME.mode = 'tap'; W.placeAt(lat, lon); g.want = null; S.pos = [Math.round(lat * 1e5) / 1e5, Math.round(lon * 1e5) / 1e5]; D.F.places(); },
    goTo(x, z) { const q = WM.toGeo(x, z); D.go(q.lat, q.lon); },
    /* next to something: on the street in front of it when there is one */
    beside(t, gap = 16) { const s = onStreet(t.x, t.z, 60); if (s && s.d > 4) return D.goTo(s.x, s.z); const a = t.turn ?? 0; D.goTo(t.x + Math.sin(a) * gap, t.z + Math.cos(a) * gap); },
    onStreet, around,
    /* somewhere free near you, for something new to stand */
    spot(r0 = 14, r1 = 32) { const p = WM.streetSpot(ME.x, ME.z, r0, r1); if (p) return p; const a = D.world.yaw + Math.PI; return [ME.x + Math.sin(a) * r0, ME.z + Math.cos(a) * r0]; },
    /* put a monster on the map. boss types stand still and nothing sweeps them away */
    spawn(type, { level, at } = {}) { const M = MONSTERS[type], [x, z] = at || D.spot(), m = { id: 'dev' + (D.n = (D.n || 0) + 1), type, level: Math.max(1, Math.round(level || M.level || S.hero.level)), x, z, hx: x, hz: z, born: g.time, dev: true, face: Math.atan2(ME.x - x, ME.z - z) }; if (M.boss) Object.assign(m, { boss: true, roam: true }); D.FL.monsters.push(m); return m; },
    /* press a tool from code: D.do('level', { n: 9 }) · which = the button */
    async do(id, values = {}, which = 0) { const t = D.tools.find((x) => x.id === id); if (!t) throw new Error(`There is no tool called "${id}"`); const v = { ...PANEL.startValues(D, t), ...values }; return PANEL.press(D, t, which, v, { quiet: true }); },
    /* the hero's looks and the numbers on screen, after a change */
    fresh() { ST.setHealth(ST.health()); GI.forget(); game.dress(); D.RO.redress(); UI.hudTick(); save(); },
    again: (then) => SV.again(then, D.mode()),
  };
  for (const f of FILES) try { const T = await import(`./tools/${f}.js`); for (const t of [...T.default, ...(T.layers?.(D) || [])]) add(t); } catch (e) { console.error(`[devmode] tools/${f}.js`, e); }
  g.tuneFight = tuneFight; game.dev = D; await CLOCK.resume(D); return D;
}
/* a tool can also be added while the game runs: crawler.dev.add({ ... }) */
function add(t) { if (D.tools.some((x) => x.id === t.id)) return console.warn(`[devmode] two tools are called "${t.id}"`); D.tools.push(t); }

/* the page was loaded with devmode already open */
async function resume() {
  D.add = add; PANEL.chip(D); const go = SV.goOn(), title = () => document.querySelectorAll('#start button'); dirtyGuard(); if (!go) return;
  /* carry straight on: press the title screen's button, then finish what was asked for */
  if (S.sceneDone || !go.fresh) title()[go.mode === 'gps' ? 0 : 1]?.click(); else return;
  if (!S.sceneDone) return; for (let i = 0; i < 400 && !(D.game.view() === 'map' && !document.querySelector('#start, #floorcard') && D.FL.def?.number); i++) await wait(.1);
  if (go.start != null) await runStart(CONF.starts[go.start]); if (go.say) D.say(go.say, 3.5); if (go.open) PANEL.open(D, { tab: go.open });
}
async function runStart(s) { for (const [id, v, which] of s?.do || []) { try { await D.do(id, v, which); } catch (e) { console.error('[devmode] start', id, e); } } D.fresh(); save(true); D.say(s.name, 2.6); }
export { D };
