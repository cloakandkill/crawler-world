/* =====================================================================
   THE SYSTEM AI'S MEMORY                      guide: docs/SYSTEM-AI.md
   Which updates this player has been told about and has read, and what it
   said lately. No drawing here (js/ui/system-ai.js does that).
   In the save: S.ext.system = { notes: { id: 1 told, 2 read }, said: [[when, kind, text]] }
   Updates are remembered by name and not by number, because two of them
   can go live in a different order than they were written.
   ===================================================================== */
import SYS from '../../content/system-ai.js'; import { S, save, extra } from '../core/save.js'; import { BUILD } from '../build.js'; import { allFit, pick } from '../util.js';
const TOLD = 1, READ = 2, fits = (l, f) => allFit(f, l.if);
/* asked for each time: signing in can bring another save */
const mine = () => { const m = extra('system'); m.notes ||= {}; m.said ||= []; return m; };
/* when somebody with a save from before this existed last played: the newest time written in it, as a build number */
export const asBuild = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace('T', '.').slice(0, 15);
export const asDate = (b) => new Date(`${b.slice(0, 4)}-${b.slice(4, 6)}-${b.slice(6, 8)}T${b.slice(9, 11)}:${b.slice(11, 13)}:${b.slice(13, 15) || '00'}Z`);
export const lastPlayed = (s) => Math.max(s.started || 0, s.floor?.entered || 0, ...Object.values(s.achievements || {}), ...Object.values(s.viewers?.recent || {}).map((r) => r.at || 0));
const BEGAN = S.sceneDone, LAST = lastPlayed(S);   // as it was when the game opened

let list = [], wait = null;
/* newest first, without those for a build this phone isn't running yet: those are news after the next reload */
export const parse = (text, build = BUILD) => { const m = new Map(); for (const l of text.split('\n')) { try { const n = JSON.parse(l); if (n.id && n.build && !n.hidden && n.build <= build) m.set(n.id, n); } catch (e) { /* not a note */ } } return [...m.values()].sort((a, b) => (a.build < b.build ? 1 : a.build > b.build ? -1 : a.id < b.id ? 1 : -1)); };
/* the notes come with a build number behind the address, so an old copy in a cache can't stand in for them. Without a signal
   sw.js gives its saved copy. No luck? The next call tries again */
export function load() {
  return (wait ||= (async () => {
    try { const r = await fetch('patch-notes.jsonl?b=' + BUILD, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); const l = parse(await r.text()); if (!l.length) throw new Error('empty'); list = l; meet(); } catch (e) { console.warn('[patch notes]', e.message || e); wait = null; }
    return list;
  })());
}
/* the first time: somebody new has missed nothing, and somebody with an older save only what came after they last played */
function meet() { const m = mine(); if (m.met) return; remember(); m.met = true; for (const n of list) if (n.build <= m.from) m.notes[n.id] = READ; delete m.from; save(); }
/* kept until the notes arrive, so playing without a signal in between doesn't hide anything */
export function remember() { const m = mine(); if (!m.met && !m.from) { m.from = BEGAN ? asBuild(LAST) : BUILD; save(); } }
export const notes = () => list;
export const isNew = (n) => (mine().notes[n.id] || 0) < READ;
export const unread = () => list.filter(isNew);
/* what nobody told this player yet */
export const untold = () => (mine().met ? list.filter((n) => !mine().notes[n.id]) : []);
const mark = (l, v) => { const m = mine().notes; for (const n of l) m[n.id] = Math.max(m[n.id] || 0, v); save(true); };
export const told = (l) => mark(l, TOLD), read = (l) => mark(l, READ);
/* the lines of a note as one list: new things first */
export const linesOf = (n) => Object.keys(SYS.notes.kinds).flatMap((k) => (n[k] || []).map((text) => ({ kind: k, text })));

/* ---------- what it said ---------- */
/* kind: 'say' a remark, 'award' an achievement, 'level', 'news' an update. why: the event it was about */
export function heard(kind, text, why) { if (!text || SYS.said.skip.includes(why)) return; const l = mine().said; if (l[0]?.[2] === text) return; l.unshift([Date.now(), kind, text]); l.length = Math.min(l.length, SYS.said.keep); save(); }
export const said = () => mine().said;

/* ---------- words ---------- */
export const fill = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
/* a line that fits; one with an `if` is picked first, most of the time */
export function line(lines, facts = {}, rnd = Math.random) { const fit = lines.filter((l) => fits(l, facts)), special = fit.filter((l) => l.if), l = pick(special.length && rnd() < .75 ? special : fit, rnd); return l ? fill(l.say, facts) : ''; }
export function newsLine(l) { const N = SYS.news; return l.length === 1 ? l[0].say || line(N.one, { n: 1 }) : line(l.length >= N.lots ? N.ages : N.many, { n: l.length }); }
