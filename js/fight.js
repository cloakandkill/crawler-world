/* =====================================================================
   A FIGHT, turn by turn. You pick a move, a ring closes, you tap: the closer
   to the line, the harder it lands. Then it's their turn, and the same tap
   gets you out of the way. Numbers: content/settings.js (fights), items.js,
   monsters.js. `stage` acts it out (js/view/arena.js), `ui` shows the
   buttons, rings and bars (js/ui/fight-ui.js); the checker runs fights with
   neither.
   ===================================================================== */
import SET from '../content/settings.js'; import ITEMS from '../content/items.js'; import MONSTERS from '../content/monsters.js';
import { S } from './core/save.js'; import * as ST from './core/stats.js'; import { weighted, rand } from './util.js'; import { emit } from './core/events.js'; import { leaveChance, ambushOf } from './flee.js'; import STEALTH from '../content/stealth.js';
const F = SET.fights; export const grade = (off) => (off <= F.perfect ? 'perfect' : off <= F.good ? 'good' : 'miss');
export const gradeDodge = (off, w) => (off == null ? 'miss' : Math.abs(off) <= w.perfect ? 'perfect' : off < 0 ? (-off <= w.good ? 'good' : 'miss') : off <= Math.min(w.good, w.late) ? 'good' : 'miss');
/* how far a ring has closed after t seconds (1 = the moment). A fake makes it stop and back off for a while */
export function ringAt(t, seconds, fake) { if (!fake) return t / seconds; const a = fake.at * seconds; return t < a ? t / seconds : t < a + fake.hold ? fake.at - .2 * Math.sin(Math.PI * (t - a) / fake.hold) : (t - fake.hold) / seconds; }
/* the strikes of one attack: how long each ring takes, how exact a dodge must be, and which one is a fake */
export function strikes(M, mv, level, { easy, angry, floor = {}, wins = 99, first, rnd = Math.random } = {}) {
  const D = F.dodge, m = M.dodge || {}, soft = easy ? { slower: 1.35, wider: 1.7 } : wins < D.gentle.wins ? D.gentle : { slower: 1, wider: 1 }, speed = (m.speed || 1) * (floor.speed || 1), k = Math.max(D.fastest, 1 - D.fasterPerLevel * (level - 1)) * (angry ? M.angry.windUp : 1) / speed * soft.slower, wide = (m.window || 1) * (floor.window || 1) * soft.wider;
  const K = D.fake, chance = easy || first || wins < D.gentle.wins ? 0 : mv.fake ?? m.fake ?? (level >= K.fromLevel ? Math.min(K.most, K.chance + K.perLevel * (level - K.fromLevel)) * (floor.fakes ?? 1) : 0);
  return Array.from({ length: mv.hits || 1 }, (_, i) => ({ seconds: Math.max(.42, (i ? mv.gap || m.gap || D.gap : mv.windUp) * k), perfect: D.perfect * wide, good: D.good * wide, late: D.late * wide, fake: rnd() < chance ? { at: .55 + rnd() * .2, hold: K.hold[0] + rnd() * (K.hold[1] - K.hold[0]) } : null }));
}
/* one hit's damage */
export function damage(power, hurts, armour, timing, rnd = Math.random) { const d = power * hurts * timing * (1 + (rnd() * 2 - 1) * F.wildness) - armour * F.armourWorth; return Math.max(1, Math.round(d)); }
const quiet = new Proxy({}, { get: () => () => Promise.resolve() });
/* opening: 'ambush' = it never saw you, 'pounce' = it swings first. hurt: the share of its health it has left, for one that followed you out of the last fight */
export async function fight({ foe, level, easy = false, opening = null, hurt = 1, stage = quiet, ui = quiet, floor, rnd = Math.random }) {
  const M = MONSTERS[foe], m = ST.monsterAt(foe, level), W = ST.weapon(), WD = ITEMS.weapons[W?.item || 'bare_hands'], moves = WD.moves; if (easy) { m.power *= .45; m.maxHealth = Math.round(m.maxHealth * .8); }
  const f = { foe, level, name: M.name, hp: m.maxHealth, max: m.maxHealth, mine: ST.health(), myMax: ST.maxHealth(), rest: {}, turns: 0, hitsTaken: 0, perfects: 0, guard: 0, stunned: false, angry: false, over: null, moves, easy, tries: 0, opening }; f.hp = Math.max(1, Math.round(f.max * hurt)); const surprise = opening === 'ambush' ? ambushOf(foe) : null, WORDS = STEALTH.words, say = (t, k) => ui.say?.(t.replace('{name}', M.name), k); let pounce = opening === 'pounce', slip = 1;
  const end = (r) => { f.over = r; ST.setHealth(Math.max(0, f.mine)); return { result: r, turns: f.turns, hitsTaken: f.hitsTaken, perfects: f.perfects, xp: r === 'won' ? m.xp : 0, weapon: W?.item || 'bare_hands', level, foe, left: f.hp / f.max }; };
  await ui.start?.(f); if (surprise) await say(surprise.freeTurn ? WORDS.ambushFree : WORDS.ambush, 'ambush'); if (pounce) await say(WORDS.pounce, 'pounce');
  while (!f.over) {
    f.leave = leaveChance({ foe, level, tries: f.tries, easy }); const pick = pounce ? { nothing: true } : await ui.choose(f); pounce = false; slip = 1;
    if (pick.run) { if (rnd() < f.leave) { await ui.say?.(WORDS.ran); return end('fled'); } f.tries++; slip = STEALTH.leave.failHurts; emit('run.failed', { monster: foe }); await ui.say?.(WORDS.runFailed); }
    if (!pick.nothing) f.turns++; f.guard = 0;
    if (pick.snack) { const k = ITEMS.snacks[pick.snack]; S.snacks[pick.snack]--; emit('snack.eaten', { snack: pick.snack }); const h = Math.min(f.myMax - f.mine, Math.round(f.myMax * k.heals)); f.mine += h; stage.heal(); ui.float?.('hero', '+' + h, 'heal'); ui.bars?.(f); await ui.pause?.(.7); }
    else if (pick.move) {
      const mv = pick.move, first = surprise && f.turns === 1 ? surprise.hurts : 1, off = await ui.ring({ kind: 'strike', seconds: mv.ring, label: mv.name }), g = grade(off), t = F.hit[g]; if (g === 'perfect') { f.perfects++; S.stats.perfect++; } f.rest[mv.id] = mv.rest + 1; if (mv.cost) f.mine = Math.max(1, f.mine - Math.round(f.myMax * mv.cost)); const total = mv.hits || 1; ui.grade?.(g);
      await stage.heroStrike(WD.swing, total, (i) => { const crit = mv.crit && rnd() < mv.crit, d = damage(ST.power(), mv.hurts, m.armour, t * first * (crit ? 2 : 1), rnd); f.hp = Math.max(0, f.hp - d); stage.foeHurt(g === 'perfect' || crit, i % 2 ? -1 : 1); ui.float?.('foe', d, crit ? 'crit' : g); ui.hit?.(g, crit); ui.bars?.(f); });
      if (mv.guard) { f.guard = mv.guard; stage.heroGuard(); } if (mv.heal) { const h = Math.min(f.myMax - f.mine, Math.round(f.myMax * mv.heal)); f.mine += h; if (h) { stage.heal(); ui.float?.('hero', '+' + h, 'heal'); } } if (mv.stun && f.hp > 0 && rnd() < mv.stun * (g === 'miss' ? .5 : 1)) f.stunned = true; ui.bars?.(f);
    }
    for (const k of Object.keys(f.rest)) if (--f.rest[k] <= 0) delete f.rest[k];
    if (f.hp <= 0) { await stage.foeDown(); return end('won'); }
    if (M.angry && !f.angry && f.hp / f.max < M.angry.below) { f.angry = true; m.power *= M.angry.power; await ui.say?.(M.angry.line, 'angry'); }
    if (surprise?.freeTurn && f.turns === 1 && pick.move) { ui.float?.('foe', 'Baffled', 'stun'); await ui.pause?.(.8); continue; }
    if (f.stunned) { f.stunned = false; ui.float?.('foe', 'Stunned', 'stun'); await ui.pause?.(.8); continue; }
    // their turn
    const mv = M.moves[+weighted(Object.fromEntries(M.moves.map((x, i) => [i, x.weight])), rnd)], set = strikes(M, mv, level, { easy, angry: f.angry, floor, wins: S.stats.won, first: f.turns <= 1, rnd }); let hitMe = false; ui.tell?.(mv.tell, mv.name);
    for (const s of set) {
      const w = stage.windUp(s.seconds + (s.fake?.hold || 0)), off = await ui.ring({ kind: 'dodge', label: mv.tell, ...s }); await w; const g = gradeDodge(off, s), t = F.dodge.takes[g]; ui.tell?.(null); if (g === 'perfect') { f.perfects++; stage.heroDodge(); }
      await stage.foeStrike(1, () => { if (t <= 0) { ui.float?.('hero', 'Dodged', 'dodge'); return; } const d = Math.max(1, Math.round(damage(m.power, mv.hurts * slip, ST.armour(), t, rnd) * (1 - f.guard))); hitMe = true; f.mine = Math.max(0, f.mine - d); stage.heroHurt(d / f.myMax); ui.float?.('hero', '-' + d, 'hurt'); ui.hurt?.(d / f.myMax); ui.bars?.(f); }); if (f.mine <= 0) break;
    }
    if (hitMe) f.hitsTaken++;
    if (f.mine <= 0) { if (easy) { f.mine = 1; continue; } await stage.heroDown(); return end('lost'); }
    await ui.pause?.(.15);
  }
}
