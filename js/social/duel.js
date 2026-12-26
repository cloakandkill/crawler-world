/* =====================================================================
   DUELS: a friendly fight between two friends, at any distance.
   Numbers: content/social.js (duel). Words: content/social-text.js (duel.*).
   Each round both pick a move and time it, then dodge each other's. Every
   phone decides only what happens to its own hero, so there is nothing to
   argue about: duels/{pair} holds both sides' last blow (a) and what it did
   to the other one (h). Same rings, moves and sums as js/fight.js.
   ===================================================================== */
import SET from '../../content/settings.js'; import ITEMS from '../../content/items.js'; import MONSTERS from '../../content/monsters.js'; import { ink } from '../../content/theme.js'; import { SOCIAL } from '../../content/social.js';
import SPELLS from '../../content/spells.js'; import STATS from '../../content/stats.js'; import { fx, handsWorth, hitTimes } from '../systems/gifts.js';
import { S } from '../core/save.js'; import * as ST from '../core/stats.js'; import * as LT from '../systems/loot.js'; import { damage, grade, gradeDodge, strikes } from '../fight.js'; import { fightUi } from '../ui/fight-ui.js'; import { makeHero, playAnim } from '../view/hero.js'; import { sfx } from '../audio.js'; import { wait } from '../util.js';
import { F, H, T, toast, oops, again, store, save, listen, nameOf, card, now, clean, emit, isBlocked, warn, day, redraw } from './core.js'; import * as FR from './friends.js'; import { call, hangUp } from './call.js'; import { banner } from './stage.js'; import { lookIn } from './host.js';
const D = SOCIAL.duel, FI = SET.fights, path = (id) => 'duels/' + id; let G = null, docs = {}, running = null;
const pair = (u) => (F.UID < u ? F.UID + '_' + u : u + '_' + F.UID), other = (d) => d.users.find((u) => u !== F.UID);
export const setGame = (game) => { G = game; };
export const fighting = () => !!running;
/* what the other one needs to know about my hero */
const fighter = () => ({ n: clean(H().me().name, 14) || 'Crawler', lv: S.hero.level, look: H().me().look || null, gear: JSON.stringify(Object.fromEntries(Object.entries(LT.wornItems()).filter(([, i]) => i).map(([k, i]) => [k, { item: i.item, tier: i.tier }]))).slice(0, 700), pw: Math.round((ST.power() + (ST.weapon() ? 0 : handsWorth())) * 10) / 10, ar: Math.round((ST.armour() + fx().armour + fx().armourPerLevel * (S.hero.level - 1)) * 10) / 10, hp: ST.maxHealth() });

export function start() {
  docs = {}; const told = new Set();
  listen('duels', F.DB.q('duels', { where: [['users', 'array-contains', F.UID]], meta: true }).onSnapshot((r) => {
    const was = docs; docs = Object.fromEntries(r.docs.map((d) => [d.id, d.data()])); if (r.metadata.fromCache) return;
    for (const [id, d] of Object.entries(docs)) {
      const u = other(d); if (!u || isBlocked(u) || !FR.isFriend(u)) continue; const left = d.at + D.askSeconds * 1000 - now();
      if (d.st === 'ask' && d.by !== F.UID && left > 1500 && !told.has(id + d.at)) { told.add(id + d.at); sfx('open'); call('duel' + id, { text: T('duel.asks', { name: nameOf(u) }), note: T('duel.note', { n: num(d.p?.[u]?.lv) }), until: Date.now() + left, yes: [T('duel.yes'), () => accept(id, u)], no: [T('duel.no'), () => F.DB.doc(path(id)).delete().catch(() => { })] }); }
      if (d.st === 'on' && d.by === F.UID && asked === id + d.at) { asked = null; hangUp('mine'); begin(id, u); }
    }
    for (const id of Object.keys(was)) if (!docs[id]) { hangUp('duel' + id); if (asked?.startsWith(id)) { asked = null; hangUp('mine'); toast('duel.refused', { name: nameOf(other(was[id])) }); } }
  }, (e) => warn('duels', e)));
}
const num = (v) => Math.max(1, Math.round(+v || 1));
/* ---------- asking ---------- */
let asked = null;
export async function challenge(u) {
  const id = pair(u); if (running || asked || !FR.isFriend(u)) return false; if (docs[id]?.st === 'ask' && docs[id].by === u && now() - docs[id].at < D.askSeconds * 1000) return accept(id, u);
  try { await F.DB.doc(path(id)).set({ users: [F.UID, u].sort(), by: F.UID, st: 'ask', at: F.DB.now(), beat: F.DB.now(), p: { [F.UID]: fighter() } }); const d = (await F.DB.doc(path(id)).get()).data(); asked = id + d.at; } catch (e) { return oops('challenge', e, 'duel.busy'); }
  const stop = () => { asked = null; F.DB.doc(path(id)).delete().catch(() => { }); }; H().close?.();
  call('mine', { text: T('duel.waiting', { name: nameOf(u) }), until: Date.now() + D.askSeconds * 1000, no: [T('duel.stop'), stop], late: () => { stop(); toast('duel.noAnswer', { name: nameOf(u) }); } }); return true;
}
async function accept(id, u) {
  if (running) return; hangUp('duel' + id); H().close?.();
  try { await F.DB.doc(path(id)).update({ ['p.' + F.UID]: fighter(), st: 'on', beat: F.DB.now() }); begin(id, u); } catch (e) { oops('accept duel', e, 'duel.late'); }
}
/* ---------- the numbers both phones agree on: levels and gear evened out by D.even ---------- */
export function evened(a, b, even = D.even) { const m = (k) => a[k] + ((a[k] + b[k]) / 2 - a[k]) * even; return { pw: m('pw'), ar: m('ar'), hp: Math.round(m('hp') * D.health) }; }
/* ---------- the other hero on the stage ---------- */
async function put(arena, me, foe) {
  const pic = Object.keys(MONSTERS)[0]; arena.open({ look: S.hero.look, worn: LT.wornItems(), foe: pic, pair: ['cyan', 'pink'], viewers: 1 }); const spot = arena.foe.position.clone(), turn = arena.foe.rotation.y; arena.scene.remove(arena.foe);
  let gear = {}; try { for (const [k, i] of Object.entries(JSON.parse(foe.gear))) if (ST.defOf(i)) gear[k] = i; } catch (e) { } let m; try { m = makeHero(lookIn(foe.look), gear); } catch (e) { m = makeHero(lookIn(null)); }
  m.position.copy(spot); m.rotation.y = turn; arena.scene.add(m); arena.foe = m; arena.foeK = 1; arena.M = { glow: ink('cyan'), scale: 1 }; m.scale.setScalar(1);
  await Promise.all([arena.hero.userData.ready, m.userData.ready]); const A = m.userData.gl?.actions; if (A) { A.Attack ||= A.Throw; A.Happy ||= A.Cheer; } m.userData.info ||= { height: 2.6 };
}
/* ---------- the fight ---------- */
async function begin(id, u) {
  if (running) return; const first = docs[id]; running = { id, u, at: first?.at }; hangUp('duel' + id); const t0 = Date.now();
  while (!['map', 'room'].includes(G.view()) && Date.now() - t0 < 12000) await wait(.3); H().close?.(); document.querySelectorAll('.sheet').forEach((n) => n.remove());
  let end = 'gone'; try { for (let i = 0; i < 40 && !docs[id]?.p?.[u]?.hp; i++) await wait(.1); await wait(.05); const d = docs[id], my = d?.p?.[F.UID] || fighter(), their = d?.p?.[u]; if (their) end = await G.g.onStage((arena) => put(arena, my, their), (arena, size) => bout({ id, u, my, their, arena, size })) || 'gone'; } catch (e) { console.error('[social] duel', e); }
  F.DB.doc(path(id)).update({ st: 'over', beat: F.DB.now() }).catch(() => { }); running = null; settle(u, end);
}
async function bout({ id, u, my, their, arena, size }) {
  const name = clean(their.n, 14) || T('someone'), me = evened(my, their), foe = evened(their, my), ui = fightUi({ arena, size }), W = ITEMS.weapons[ST.weaponId()] || ITEMS.weapons.bare_hands, at = running.at, write = (o) => again(() => F.DB.doc(path(id)).update({ ...o, beat: F.DB.now() })).catch((e) => warn('blow', e));
  const f = { name, level: num(their.lv), hp: foe.hp, max: foe.hp, mine: me.hp, myMax: me.hp, mana: ST.maxMana(), manaMax: ST.maxMana(), spells: ST.knownSpells(), rest: {}, turns: 0, moves: [...W.moves, ...fx().moves], easy: false, tired: false, leave: 1 }, R = () => { const d = docs[id]; return d && (!at || d.at === at) ? d.p?.[u] : null; };
  /* waits for the other phone: what they did, 'out' when they gave up, 'gone' when nothing comes */
  const hear = async (what, t, secs) => { const t0 = Date.now(); for (;;) { const r = R(); if (r?.[what]?.t === t) return r[what]; if (r?.out) return 'out'; if (!r || Date.now() - t0 > secs * 1000) return 'gone'; await wait(.08); } };
  await ui.start(f); document.getElementById('fight')?.classList.add('duel'); ui.bars(f); let dazed = false, result = null;
  try {
    for (let t = 1; !result; t++) {
      f.turns = t - 1; const late = setTimeout(() => document.querySelector('#fight .moves .move:not([disabled])')?.click(), D.chooseSeconds * 1000), pick = await ui.choose(f); clearTimeout(late); if (pick.snack) { t--; continue; }   // no eating in a duel
      ui.tell(null);
      const sp = pick.spell && SPELLS[pick.spell]; if (pick.run || (!pick.move && !sp)) { await write({ [`p.${F.UID}.out`]: true }); result = 'quit'; break; }
      const mv = sp ? { ...sp, id: pick.spell } : pick.move, ring = mv.hurts ? await ui.ring({ kind: 'strike', seconds: mv.ring, label: mv.name }) : 0, g = mv.hurts ? grade(ring) : 'good'; if (mv.hurts) ui.grade(g); if (mv.hurts && !(FI.hit[g] > 0)) ui.float('foe', 'Missed', 'miss'); if (sp) f.mana = Math.max(0, f.mana - sp.cost); f.mana = Math.min(f.manaMax, f.mana + STATS.mana.perTurn); sfx(g === 'perfect' ? 'perfect' : 'tap'); f.rest[mv.id] = (mv.rest || 0) + 1; for (const k of Object.keys(f.rest)) if (--f.rest[k] <= 0) delete f.rest[k];
      const swing = mv.swing || W.swing, d = !mv.hurts || !(FI.hit[g] > 0) ? [] : Array.from({ length: mv.hits || 1 }, (_, i) => damage(sp ? ST.spellPower() * me.pw / my.pw : me.pw, mv.hurts * hitTimes(f, { swing: sp ? '' : swing, item: sp ? '' : ST.weaponId(), foe: '', first: t === 1 && !i }), sp || mv.pierce ? 0 : foe.ar, FI.hit[g] * (dazed ? D.stunned : 1) * (Math.random() < (mv.crit || 0) + ST.effect('crit') ? 2 : 1))); dazed = false;
      if (mv.cost && !sp) f.mine = Math.max(1, f.mine - Math.round(f.myMax * mv.cost)); if (mv.heal) { const h = Math.min(f.myMax - f.mine, Math.round(f.myMax * mv.heal)); f.mine += h; if (h) { arena.heal(); ui.float('hero', '+' + h, 'heal'); } } if (mv.guard) arena.heroGuard(); ui.bars(f);
      write({ [`p.${F.UID}.a`]: { t, mv: mv.name, d, p: g === 'perfect', st: !!(mv.stun && g !== 'miss' && Math.random() < mv.stun) } }); ui.tell(T('duel.wait', { name }));
      const a = await hear('a', t, D.patienceSeconds + (t === 1 ? 15 : 0)); if (a === 'out' || a === 'gone') { result = a === 'out' ? 'left' : 'gone'; break; }
      /* theirs comes at me */
      ui.tell(`${name}: ${clean(a.mv, 40)}`); if (!a.d?.length) await wait(1); const took = [], k = Math.max(D.fastest, 1 - D.faster * (t - 1)), hits = (a.d || []).slice(0, 12).map((x) => Math.max(0, Math.min(f.myMax, +x || 0))); f.dodged = false;
      for (const [i, s] of !hits.length ? [] : strikes({ dodge: {} }, { hits: hits.length, windUp: D.windUp * k, gap: D.gap * k, fake: a.p && D.perfectFakes && !fx().noFakes ? 1 : 0 }, 1, { quick: ST.effect('dodge') }).entries()) {
        const w = arena.windUp(s.seconds + (s.fake?.hold || 0)), dodged = await ui.ring({ kind: 'dodge', label: a.mv, ...s }); await w; const q = gradeDodge(dodged, s), share = FI.dodge.takes[q]; if (i === 0) ui.tell(null); if (q === 'perfect') { arena.heroDodge(); f.dodged = true; }
        await arena.foeStrike(1, () => { const x = share <= 0 ? 0 : Math.max(1, Math.round(hits[i] * share * (1 - (mv.guard || 0)))); took.push(x); if (!x) return ui.float('hero', T('duel.dodged'), 'dodge'); f.mine = Math.max(0, f.mine - x); arena.heroHurt(x / f.myMax); ui.float('hero', '-' + x, 'hurt'); ui.hurt(x / f.myMax); ui.bars(f); }); if (f.mine <= 0) break;
      }
      if (a.st) { dazed = true; ui.float('hero', T('duel.stunned'), 'stun'); }
      write({ [`p.${F.UID}.h`]: { t, hp: Math.round(f.mine), took } });
      const h = await hear('h', t, D.patienceSeconds); if (h === 'out' || h === 'gone') { result = h === 'out' ? 'left' : 'gone'; break; }
      /* mine lands */
      const last = d.length - 1; if (f.mine > 0 || h.hp <= 0) { const land = (i) => { const x = +h.took?.[i] || 0; if (i === last) f.hp = Math.max(0, Math.min(f.max, +h.hp || 0)); else f.hp = Math.max(+h.hp || 0, f.hp - x); if (x) { arena.foeHurt(g === 'perfect', i % 2 ? -1 : 1); ui.float('foe', x, g); ui.hit(g); } else { ui.float('foe', T('duel.dodged'), 'dodge'); arena.over(.3, (z) => { arena.foe.position.x = 1.05 + Math.sin(z * 3.14) * 1.1; }); } ui.bars(f); }; if (!d.length) { f.hp = Math.max(0, +h.hp || 0); ui.bars(f); await wait(.5); } else if (sp) await arena.cast(sp, land); else await arena.heroStrike(swing, d.length, land); } else { f.hp = Math.max(0, +h.hp || 0); ui.bars(f); }
      if (f.mine <= 0 || h.hp <= 0) result = f.mine > 0 ? 'win' : h.hp > 0 ? 'lose' : 'draw'; else await wait(.15);
    }
    if (['win', 'left', 'draw'].includes(result)) { sfx('win'); await arena.foeDown(); } if (['lose', 'draw'].includes(result)) { sfx('lose'); await arena.heroDown(); } if (result === 'win' || result === 'left') playAnim(arena.hero, 'Cheer');
    await banner(T('duel.' + (result === 'left' ? 'win' : result)), T('duel.end.' + result, { name }), result === 'lose' || result === 'quit' ? 'ash' : 'acid'); return result === 'left' && f.turns < 2 ? 'walk' : result;
  } finally { ui.end(); }
}
/* ---------- afterwards ---------- */
export const record = (u) => store().duels?.with?.[u] || [0, 0];
function settle(u, end) {
  const s = store(), d = s.duels ||= { day: 0, n: 0, with: {} }; if (d.day !== day()) { d.day = day(); d.n = 0; } const won = end === 'win' || end === 'left', lost = end === 'lose' || end === 'quit'; if (won || lost) { const r = d.with[u] ||= [0, 0]; r[won ? 0 : 1]++; }
  const prize = { win: 'win', left: 'win', lose: 'lose', draw: 'draw' }[end]; if (prize && d.n < D.rewardsPerDay) { d.n++; const got = H().give(D.reward[prize], 'duel'); if (got) H().toast?.(T('duel.got', { got })); } else if (prize) toast('duel.glory');
  save(); if (prize) { FR.award(u, 'duel'); emit(won ? 'duel.won' : lost ? 'duel.lost' : 'duel.draw', { name: nameOf(u), levelGap: (card(u)?.level || S.hero.level) - S.hero.level, wins: Object.values(d.with).reduce((n, r) => n + r[0], 0) }); } redraw();
}
export const reset = () => { docs = {}; asked = null; hangUp('mine'); };
