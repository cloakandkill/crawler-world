/* =====================================================================
   PARTY BOSSES: when somebody in a party fights a boss, the others can join.
   Numbers: content/social.js (raid). Words: content/social-text.js (raid.*).
   Everybody runs their own fight (js/fight.js) against the same health bar:
   raids/{party} counts what each one dealt. The game's own fight is wrapped
   through g.fight, so timing, moves, dodging and rewards stay Floor 1's.
   ===================================================================== */
import MONSTERS from '../../content/monsters.js'; import SET from '../../content/settings.js'; import { ink } from '../../content/theme.js'; import { SOCIAL } from '../../content/social.js';
import { S, save } from '../core/save.js'; import * as ST from '../core/stats.js'; import { fight } from '../fight.js'; import { FL, remove } from '../floor.js'; import { ME } from '../walk.js'; import { makeHero, playAnim } from '../view/hero.js'; import { wait } from '../util.js';
import { F, H, T, toast, oops, again, listen, drop, nameOf, card, now, emit, isBlocked, warn, loadCards } from './core.js'; import { call, hangUp } from './call.js'; import { lookIn, wornIn } from './host.js';
const D = SOCIAL.raid, path = () => 'raids/' + F.partyId; let G = null, R = null, hearing = null, mine = null, joining = false, told = 0, fallen = 0, left = null;
const SPOTS = [[-1.6, .3, .92], [1.75, 1.7, .92], [-2.3, -2.1, .9], [2.6, .2, .9], [-3, 1.6, .9]];
export const setGame = (game) => { G = game; game.g.fight = (a) => (may(a) ? shared(a) : fight(a)); };
export const reset = () => { hearing = null; R = null; hangUp('raid'); };
const on = (r = R) => Object.entries(r?.who || {}).filter(([, w]) => w.on).map(([u]) => u), live = (r = R) => !!r && r.hp > 0 && now() - r.beat < D.staleSeconds * 1000 && on(r).length > 0;
const bossName = (r = R) => MONSTERS[r?.foe]?.name || '?';
/* once a second: listens to the party I'm in now */
export function tick() {
  const id = D.on && F.on && F.party?.ids.length > 1 ? F.partyId : null; if (id === hearing) return; drop('raid'); hearing = id; R = null; hangUp('raid'); if (!id) return;
  listen('raid', F.DB.doc('raids/' + id).onSnapshot((d) => { if (hearing !== id) return; const was = R; R = d.exists ? d.data() : null; heard(was); }, (e) => warn('raid', e)));
}
function heard(was) {
  if (mine) return mine.heard(was); if (!R) return hangUp('raid');
  if (fallen && fallen === R.at && R.hp <= 0) { fallen = 0; clear(); const got = H().give(D.fallen, 'raid'); toast('raid.finished', { boss: bossName(), got }); emit('raid.won', { members: Object.keys(R.who).length, fallen: true }); }
  const by = on().find((u) => u !== F.UID && !isBlocked(u)); if (!live() || F.UID in R.who || !by || !MONSTERS[R.foe] || (D.sameFloor && R.fl !== S.floor.number)) return hangUp('raid');
  if (told === R.at) return; told = R.at; loadCards([by]); call('raid', { text: T('raid.call', { name: nameOf(by), boss: bossName() }), note: T('raid.level', { n: R.lv }), until: Date.now() + D.joinSeconds * 1000, yes: [T('raid.join'), join], no: [T('raid.no')] });
}
/* I was knocked out and the others finished it: it's gone from my map too, and it no longer blocks my Stairwell */
function clear() { const m = left; left = null; if (!m || m.id === 'raid' || !FL.monsters.includes(m)) return; if (m.lair) (S.lairs ||= {})[m.lair] = Date.now(); const p = m.at && FL.places.find((q) => q.id === m.at); if (p) { S.beaten[FL.def.number] = Date.now(); p.open = true; } remove(m); save(); }
/* ---------- joining somebody else's fight ---------- */
async function join() {
  if (joining || mine || !live()) return toast('raid.over'); joining = true; H().close?.(); const r = R, k = Math.round(r.base * D.healthPerHelper);
  try {
    const t0 = Date.now(); while (G.view() !== 'map' && Date.now() - t0 < 8000) { if (G.view() === 'room') await G.g.leaveRoom(); await wait(.3); } if (G.view() !== 'map' || G.g.fighting) return toast('raid.over');
    await again(() => F.DB.doc(path()).update({ ['who.' + F.UID]: { d: 0, on: true }, max: F.DB.inc(k), hp: F.DB.inc(k), beat: F.DB.now() })); document.querySelectorAll('.sheet').forEach((n) => n.remove());
    /* the same boss, for as long as the fight lasts. Beating a floor's own boss opens your Stairwell too */
    const floors = FL.def?.boss === r.foe, m = { id: 'raid', type: r.foe, level: r.lv, boss: true, raid: true, ...(floors ? { at: FL.places.find((p) => p.kind === 'stairwell' && !p.open)?.id } : { lair: 'raid' }), x: ME.x, z: ME.z, hx: ME.x, hz: ME.z, born: G.g.time }; FL.monsters.push(m); try { await G.startFight(m); } finally { remove(m); }
  } catch (e) { oops('join boss', e, 'raid.over'); } finally { joining = false; }
}
/* ---------- the fight, with a shared health bar ---------- */
const may = (a) => D.on && F.on && !a.easy && MONSTERS[a.foe]?.boss && F.party?.ids.length > 1 && hearing === F.partyId && (joining || !live());
async function shared(a) {
  const ui0 = a.ui, st0 = a.stage, base = Math.round(ST.monsterAt(a.foe, a.level).maxHealth), helper = joining, me = F.UID, doc = F.DB.doc(path()), allies = new Map(); let f = null, known = 0, owed = 0, dead = false, over = false, wake = null, last = null; const gone = new Promise((ok) => { wake = ok; });
  if (!helper) { R = { by: me, foe: a.foe, lv: a.level, fl: S.floor.number, base, max: base, hp: base, at: now(), beat: now(), who: { [me]: { d: 0, on: true } } }; doc.set({ ...R, at: F.DB.now(), beat: F.DB.now() }).catch((e) => { warn('raid', e); over = true; }); }
  /* what I dealt goes out in one piece per attack */
  const send = () => { if (over || !owed) return; const n = Math.min(owed, R?.base || base); owed -= n; again(() => doc.update({ hp: F.DB.inc(-n), [`who.${me}.d`]: F.DB.inc(n), beat: F.DB.now() }), 3).catch((e) => warn('hit', e)); if (owed > 0) setTimeout(send, 60); };
  const show = () => { if (!f || over) return; f.max = Math.max(1, R.max); f.hp = known = dead ? 0 : Math.max(0, Math.min(R.max, R.hp - owed)); ui0.bars(f); };
  const strip = () => { const n = document.querySelector('#fight .foe'); if (!n) return; let s = document.getElementById('raidWith'); const names = on().filter((u) => u !== me).map(nameOf); if (!s) n.append(s = Object.assign(document.createElement('div'), { id: 'raidWith' })); s.textContent = names.length ? T('raid.with', { names: names.join(', ') }) : helper ? '' : T('raid.open'); };
  function stand() {   // the others, on the stage with you
    if (over || !G.arena.hero) return; const here = on().filter((u) => u !== me && !isBlocked(u)).slice(0, D.helpersShown); for (const [u, o] of allies) if (!here.includes(u)) { G.arena.scene.remove(o); allies.delete(u); }
    for (const u of here) if (!allies.has(u)) { const used = [...allies.values()].map((o) => o.spot), i = SPOTS.findIndex((_, j) => !used.includes(j)), [x, z, k] = SPOTS[i]; let o; try { o = makeHero(lookIn(card(u)?.look), wornIn(card(u)?.look)); } catch (e) { o = makeHero(lookIn(null)); } o.spot = i; o.position.set(x, 0, z); o.scale.setScalar(k); o.rotation.y = Math.atan2(1.05 - x, -1.8 - z); G.arena.scene.add(o); allies.set(u, o); }
  }
  mine = { heard(was) {
    if (!R || over) return; if (R.at && last && Math.abs(R.at - last) > 6e4) { over = true; return; } last = R.at;
    for (const [u, w] of Object.entries(R.who)) { if (u === me) continue; const b = was?.who?.[u]; if (!b) { if (was) { ui0.say?.(T('raid.joined', { name: nameOf(u) })); } } else if (w.d > b.d) { const o = allies.get(u); if (o) playAnim(o, 'Throw', { once: true, timeScale: 1.8 }); ui0.float?.('foe', w.d - b.d, 'ally'); const p = G.arena.middle('foe'); G.arena.fx.sparks(p.x, p.y, p.z + .4, [ink('cyan'), ink('bone')], 12, 5, .5); } else if (b.on && !w.on && R.hp > 0) toast('raid.down', { name: nameOf(u) }); }
    if (R.hp - owed <= 0) { dead = true; wake('dead'); } show(); strip(); stand();
  } };
  const race = (p, v) => (dead ? Promise.resolve(v) : Promise.race([p, gone.then(() => v)]));
  const ui = { ...ui0,
    async start(x) { f = x; f.max = R.max; f.hp = known = Math.max(0, R.hp); await ui0.start(f); show(); strip(); stand(); },
    bars(x) { const d = Math.round(known - x.hp); if (d > 0 && !dead) owed += d; known = x.hp; ui0.bars(x); if (x.hp <= 0) { dead = true; wake('dead'); send(); } },
    choose(x) { send(); if (R && now() - R.beat > 15000) doc.update({ beat: F.DB.now() }).catch(() => { }); return race(ui0.choose(x), { run: true }); },
    ring(o) { send(); return race(ui0.ring(o), o.kind === 'strike' ? 0 : null); }, tell(...x) { send(); ui0.tell?.(...x); }, say: (...x) => (dead && x.length < 2 ? Promise.resolve() : ui0.say(...x)),
  }, stage = new Proxy(st0, { get: (t, k) => { if (k === 'foeStrike' && dead) return () => Promise.resolve(); const v = t[k]; return typeof v === 'function' ? v.bind(t) : v; } }), beat = setInterval(() => { if (!over && !document.hidden) doc.update({ beat: F.DB.now() }).catch(() => { }); }, 20000);
  let r; try {
    r = await fight({ ...a, ui, stage, rnd: () => (dead ? 0 : Math.random()) }); send(); if (dead && r.result !== 'won') { if (r.result === 'fled') await st0.foeDown(); r = { ...r, result: 'won', xp: ST.monsterAt(a.foe, a.level).xp }; ST.setHealth(Math.max(1, ST.health())); }
    if (r.result === 'won') { const n = Object.keys(R?.who || {}).length; if (helper) r.xp = Math.round(r.xp * D.helperXp); if (n > 1) emit('raid.won', { members: n, dealt: R.who[me]?.d || 0, fallen: false }); } else if (!over) { fallen = r.result === 'lost' ? R?.at || 0 : 0; left = fallen ? FL.monsters.filter((x) => x.boss && x.type === a.foe && x.level === a.level).sort((x, y) => Math.hypot(x.x - ME.x, x.z - ME.z) - Math.hypot(y.x - ME.x, y.z - ME.z))[0] || null : null; if (fallen && on().some((u) => u !== me)) toast('raid.fell'); }
  } finally { clearInterval(beat); for (const o of allies.values()) G.arena.scene.remove(o); document.getElementById('raidWith')?.remove(); const w = over; over = true; mine = null; if (!w) again(() => doc.update({ [`who.${me}.on`]: false, beat: F.DB.now() }), 3).catch(() => { }); }
  return r;
}
