/* =====================================================================
   THE SAVE, kept on this phone                     guide: docs/EVENTS.md
   One object, S. Change it, then call save(). Other parts of the game
   (guilds, friends ...) keep their own things in S.ext.<name>, which this
   file never touches: const mine = extra('social', { friends: [] }).
   While a test copy is in use (docs/DEVMODE.md) all of this happens to the copy.
   ===================================================================== */
import { saveKey } from '../dev/flag.js';
export const KEY = 'crawler-world/save-v1', HERE = saveKey(KEY);
export const fresh = () => ({
  v: 1, id: Math.random().toString(36).slice(2, 10), started: Date.now(),
  hero: { look: null, name: '', level: 1, xp: 0, health: null, points: {}, stamina: null, mana: null, healAt: 0, boosts: [] },   // points: put into each stat. null = full
  quick: null, bagView: { tab: 'all', sorts: {} },
  bag: [], worn: { weapon: null, head: null, body: null, back: null, hands: null, legs: null, extra: null },
  snacks: { flat_cola: 1 }, boxes: [],
  floor: { number: 0, seed: Math.floor(Math.random() * 1e9), playDays: [], entered: 0, cleared: [], goal: 0, walked: 0, patron: 0 },
  sceneDone: false, entrance: null, moved: {}, beaten: {}, marks: {}, swings: {},
  achievements: {}, counts: {}, luck: {}, opened: 0,
  asked: {}, patrons: {}, slept: null,          // for each floor: Crowd Requests that have paid, Patron Boxes that have come (js/systems/days.js)
  viewers: { hype: 0, best: 0, recent: {} },
  guide: { done: [], step: 0, met: [] },
  settings: { sound: 1, music: .6, calm: null, autoTiming: false, quality: 'auto' },
  stats: { won: 0, lost: 0, metres: 0, perfect: 0 },
  aware: 0, ext: {},
});
export let S = load();
function merge(a, b) { for (const [k, v] of Object.entries(b || {})) { if (v && typeof v === 'object' && !Array.isArray(v) && a[k] && typeof a[k] === 'object' && !Array.isArray(a[k])) merge(a[k], v); else a[k] = v; } return a; }
function load() { try { const t = localStorage.getItem(HERE); if (t) return merge(fresh(), JSON.parse(t)); } catch (e) { console.warn('save', e); } return fresh(); }
let timer = 0;
export let save = function (now) { clearTimeout(timer); const write = () => { try { localStorage.setItem(HERE, JSON.stringify(S)); } catch (e) { console.warn('save', e); } }; if (now) write(); else timer = setTimeout(write, 250); };
export function wipe() { clearTimeout(timer); save = () => {}; try { localStorage.removeItem(HERE); } catch (e) { } }
/* swap in another save, e.g. the online one. Reload the page right after */
export function replaceSave(text) { clearTimeout(timer); save = () => {}; try { localStorage.setItem(HERE, text); } catch (e) { console.warn('save', e); } }
export const extra = (name, start = {}) => (S.ext[name] ||= start);
if (typeof addEventListener === 'function') { addEventListener('pagehide', () => save(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) save(true); }); }
