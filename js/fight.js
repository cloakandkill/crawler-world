/* =====================================================================
   A FIGHT, turn by turn. You pick a move, a ring closes, you tap: the closer
   to the line, the harder it lands. Then it's their turn, and the same tap
   gets you out of the way. Every hit and dodge costs stamina; with none left
   you hit softer and can't dodge. Numbers: content/settings.js (fights),
   stats.js, spells.js, items.js, monsters.js. `stage` acts it out (js/view/arena.js), `ui` shows the
   buttons, rings and bars (js/ui/fight-ui.js); the checker runs fights with
   neither.
   ===================================================================== */
import SET from '../content/settings.js'; import ITEMS from '../content/items.js'; import MONSTERS from '../content/monsters.js'; import SPELLS from '../content/spells.js'; import STATS from '../content/stats.js';
import { S } from './core/save.js'; import * as ST from './core/stats.js'; import { weighted, rand } from './util.js'; import { emit } from './core/events.js'; import { leaveChance, ambushOf } from './flee.js'; import STEALTH from '../content/stealth.js'; import { fx, handsWorth, hitTimes, hurtTimes } from './systems/gifts.js'; import { lifelineReady, useLifeline } from './systems/magic.js';
import { grade, gradeDodge, dodgeRing } from './timing.js'; export { grade, gradeDodge }; const F = SET.fights;
/* how far a ring has closed after t seconds (1 = the moment). A fake makes it stop and back off for a while */
export function ringAt(t, seconds, fake) { if (!fake) return t / seconds; const a = fake.at * seconds; return t < a ? t / seconds : t < a + fake.hold ? fake.at - .2 * Math.sin(Math.PI * (t - a) / fake.hold) : (t - fake.hold) / seconds; }
/* the strikes of one attack: how long each ring takes, how exact a dodge must be, and which one is a fake. quick = how much more time Dexterity gives you */
export function strikes(M, mv, level, { easy, angry, floor = {}, wins = 99, first, quick = 0, fakes = 1, rnd = Math.random } = {}) {
  const D = F.dodge, m = M.dodge || {}, soft = easy ? { slower: 1.35, wider: 1.7 } : wins < D.gentle.wins ? D.gentle : { slower: 1, wider: 1 }, speed = (m.speed || 1) * (floor.speed || 1), k = Math.max(D.fastest, 1 - D.fasterPerLevel * (level - 1)) * (angry ? M.angry.windUp : 1) / speed * soft.slower, wide = (m.window || 1) * (floor.window || 1) * soft.wider * (1 + quick);
  const K = D.fake, chance = easy || first || wins < D.gentle.wins ? 0 : mv.fake ?? m.fake ?? (level >= K.fromLevel ? Math.min(K.most, K.chance + K.perLevel * (level - K.fromLevel)) * (floor.fakes ?? 1) * fakes : 0);
  return Array.from({ length: mv.hits || 1 }, (_, i) => dodgeRing({ seconds: Math.max(.42, (i ? mv.gap || m.gap || D.gap : mv.windUp) * k), wide, fake: rnd() < chance ? { at: .55 + rnd() * .2, hold: K.hold[0] + rnd() * (K.hold[1] - K.hold[0]) } : null }));
}
/* one of your hits on a monster */
export function damage(power, hurts, armour, timing, rnd = Math.random) { const d = power * hurts * timing * (1 + (rnd() * 2 - 1) * F.wildness) - armour * F.monsterArmour; return Math.max(1, Math.round(d)); }
/* one of its hits on you. Your armour stops a share of it: stops(90, 66) = .58 against a monster with 66 power */
export const stops = (armour, power) => { const a = Math.max(0, armour) * F.armour.worth; return Math.min(F.armour.most, a / (a + Math.max(1, power))); };
export function hurts(power, move, armour, taken, rnd = Math.random) { return Math.max(1, power * move * taken * (1 + (rnd() * 2 - 1) * F.wildness) * (1 - stops(armour, power))); }
const quiet = new Proxy({}, { get: () => () => Promise.resolve() });
/* opening: 'ambush' = it never saw you, 'pounce' = it swings first. hurt: the share of its health it has left, for one that followed you
   out of the last fight. came: it walked up to you, not you to it. Running: the chance is js/flee.js, f.leave shows it
   pet: who fights beside you, made by js/systems/pets.js */
export async function fight({ foe, level, easy = false, opening = null, came = false, hurt = 1, pet = null, stage = quiet, ui = quiet, floor, rnd = Math.random }) {
  const M = MONSTERS[foe], m = ST.monsterAt(foe, level), W = ST.weapon(), WD = ITEMS.weapons[W?.item || 'bare_hands'], moves = WD.moves; if (easy) { m.power *= .45; m.maxHealth = Math.round(m.maxHealth * .8); }
  const f = { foe, level, name: M.name, hp: m.maxHealth, max: m.maxHealth, mine: ST.health(), myMax: ST.maxHealth(), mana: ST.mana(), manaMax: ST.maxMana(), spells: ST.knownSpells(), rest: {}, turns: 0, hitsTaken: 0, perfects: 0, guard: 0, stunned: false, angry: false, over: null, moves, easy, charmed: false, tired: false };
  /* practice is free: the first lessons never tire anybody */
  const Z = STATS.stamina, tire = (n) => { if (easy) return; ST.tire(n, 'fight'); if (!f.tired && ST.tired()) { f.tired = true; ui.tired?.(f); } ui.bars?.(f); }, soft = () => (f.tired ? Z.tiredHits : 1), keep = () => { ST.setHealth(Math.max(0, f.mine)); ST.setMana(f.mana); };
  f.tired = !easy && ST.tired(); if (easy) pet = null; Object.assign(f, { pet, opening, tries: 0, leave: 1, hp: Math.max(1, Math.round(f.max * hurt)) });
  const surprise = opening === 'ambush' ? ambushOf(foe) : null, WORDS = STEALTH.words, opener = () => (surprise && f.turns === 1 ? surprise.hurts * X.ambush : 1); let pounce = opening === 'pounce', slip = 1;
  /* what your species, class and magic gear do (js/systems/gifts.js). Practice fights leave it out */
  const X = fx(easy), who = { monster: foe, levelGap: level - S.hero.level, easy }, hands = W ? 0 : handsWorth(), extraArmour = X.armour + X.armourPerLevel * (S.hero.level - 1); f.moves = [...moves, ...X.moves];
  const end = (r) => { f.over = r; keep(); return { result: r, turns: f.turns, hitsTaken: f.hitsTaken, perfects: f.perfects, xp: r === 'won' ? m.xp : 0, spells: f.spellsCast || 0, tired: f.tired, weapon: W?.item || 'bare_hands', level, foe, left: f.hp / f.max }; };
  Object.assign(f, { boss: !!M.boss, shell: Math.round(f.myMax * X.shell), cameToYou: came || pounce, grudge: !easy && S.hero.grudge, poisoned: 0 }); if (!opening && !easy && rnd() < X.caughtOut) pounce = true;
  const heal = (h, from) => { h = Math.min(f.myMax - f.mine, Math.round(h * (from === 'gift' ? X.healing : 1))); if (!(h > 0) || X.noHeal) return 0; f.mine += h; stage.heal(); ui.float?.('hero', '+' + h, 'heal'); ui.bars?.(f); return h; };
  /* damage that isn't one of your moves: fire, poison, chickens, lightning */
  const nip = async (d, word) => { d = Math.max(1, Math.round(d)); f.hp = Math.max(0, f.hp - d); stage.foeHurt(false, 1); if (word) ui.float?.('foe', word, 'stun'); ui.float?.('foe', d, 'good'); ui.bars?.(f); await ui.pause?.(.25); };
  const landed = (d) => { f.landed = true; f.dealt += d; if (X.poison && rnd() < X.poison) f.poisoned = 3; if (X.grudgeKind && !easy) S.kindHits = { id: foe, n: S.kindHits?.id === foe ? Math.min(99, S.kindHits.n + 1) : 1 }; };
  /* your pet's go, right after yours: a bite, and whatever else it does (content/pets.js) */
  const petTurn = async () => {
    const B = pet.bite, big = B.times && (!B.first || !pet.bitten) ? B.times : 1; pet.bitten = true; await stage.petStrike(() => { const d = Math.max(1, Math.round(pet.power * big * (1 + (rnd() * 2 - 1) * pet.wildness) - m.armour * F.monsterArmour * .5)); f.hp = Math.max(0, f.hp - d); stage.foeHurt(false, -1); ui.float?.('foe', d, 'pet'); ui.bars?.(f); }); if (f.hp > 0 && B.stun && rnd() < B.stun) f.stunned = true;
    if (pet.heals && f.turns % pet.heals.every === 0 && f.mine < f.myMax) { const h = Math.min(f.myMax - f.mine, Math.max(1, Math.round(f.myMax * pet.heals.share * X.healing))); f.mine += h; stage.heal(); ui.float?.('hero', '+' + h, 'heal'); ui.bars?.(f); }
  };
  /* it goes for the pet instead of you: nothing to dodge, nothing you can do */
  const atPet = async (mv) => { ui.tell?.(pet.words.intercept.replace('{name}', pet.name), mv.name); await stage.windUp(.55); ui.tell?.(null); await stage.foeStrike(1, () => { const d = Math.max(1, Math.round(m.power * mv.hurts * (mv.hits || 1) * (1 + (rnd() * 2 - 1) * F.wildness) * (1 - pet.shrugs))); pet.hp = Math.max(0, pet.hp - d); stage.petHurt(); ui.float?.('pet', '-' + d, 'hurt'); ui.bars?.(f); }, 'pet'); if (pet.hp <= 0) { stage.petDown(); await ui.say?.(pet.words.knocked.replace('{name}', pet.name)); } };
  await ui.start?.(f); if (surprise) await ui.say?.(surprise.freeTurn ? WORDS.ambushFree : WORDS.ambush, 'ambush'); if (pounce) await ui.say?.(WORDS.pounce.replace('{name}', M.name), 'pounce');
  if (!opening && !easy && !M.boss && rnd() < ST.effect('charm')) { f.stunned = f.charmed = true; await ui.say?.('It likes you. It misses its first turn'); emit('fight.charmed', { monster: foe }); }
  /* your own rings are kinder in practice and in your first fights */
  const kind = easy ? 1.7 : S.stats.won < F.rings.early.wins ? F.rings.early.wider : 1, missed = (g, i) => { if (F.hit[g] > 0) return false; if (!i) { ui.float?.('foe', 'Missed', 'miss'); ui.hit?.('miss'); } return true; };
  if (X.encore && S.lastBeat && !easy) { await ui.say?.(`${MONSTERS[S.lastBeat]?.name || 'Somebody'} owes you one`); const d = Math.min(f.hp - 1, damage(ST.power() + hands, X.encore, m.armour, 1, rnd)); f.hp -= d; stage.foeHurt(true, 1); ui.float?.('foe', d, 'crit'); ui.bars?.(f); await ui.pause?.(.4); }
  while (!f.over) {
    f.leave = leaveChance({ foe, level, tries: f.tries, easy }); if (X.shuffle && f.turns) f.moves = [...f.moves].sort(() => rnd() - .5); f.dealt = 0;
    const nap = !pounce && f.turns > 0 && rnd() < X.doze, pick = pounce ? {} : nap ? { nap } : await ui.choose(f); if (pick.end) { await stage[{ won: 'foeDown', lost: 'heroDown' }[pick.end]]?.(); if (pick.end === 'lost') f.mine = 0; return end(pick.end); } if (pick.run && rnd() < f.leave) { await ui.say?.(WORDS.ran); return end('fled'); }
    if (!pounce) f.turns++; pounce = false; slip = 1; if (!(f.guardFor-- > 0)) f.guard = 0; const before = f.mine;
    if (pick.run) { f.tries++; slip = STEALTH.leave.failHurts; emit('run.failed', { monster: foe }); await ui.say?.(WORDS.runFailed); }
    else if (nap) { ui.float?.('hero', 'Zzz', 'stun'); await ui.say?.('You nod off'); heal(f.myMax * X.napHeal); await ui.pause?.(.5); }
    else if (pick.snack) { keep(); const got = ST.eat(pick.snack); if (got && X.noHeal) { got.health = 0; ST.setHealth(f.mine); } if (got) { f.myMax = ST.maxHealth(); f.mine = ST.health(); f.manaMax = ST.maxMana(); f.mana = ST.mana(); f.spells = ST.knownSpells(); f.tired = !easy && ST.tired(); stage.heal(); if (got.health) ui.float?.('hero', '+' + got.health, 'heal'); if (got.mana) ui.float?.('hero', '+' + got.mana, 'mana'); if (got.stamina) ui.float?.('hero', '+' + got.stamina, 'stamina'); } ui.bars?.(f); await ui.pause?.(.7); }
    else if (pick.spell) {
      const sp = SPELLS[pick.spell]; f.mana = Math.max(0, f.mana - sp.cost); if (sp.rest) f.rest[pick.spell] = sp.rest + 1; ui.bars?.(f); let g = 'good';
      if (sp.hurts) { g = grade(await ui.ring({ kind: 'strike', seconds: sp.ring, label: sp.name, wide: kind }), kind); if (g === 'perfect' && rnd() < X.sneeze) { g = 'good'; ui.float?.('hero', 'Achoo!', 'stun'); } if (g === 'perfect') { f.perfects++; S.stats.perfect++; } ui.grade?.(g); const t = F.hit[g] * soft() * opener(); await stage.cast(sp, (i) => { if (missed(g, i)) return; const crit = rnd() < ST.effect('crit') + X.crit, d = damage(ST.spellPower(), sp.hurts * X.spellDamage * hitTimes(f, { foe, first: !f.landed }), 0, t * (crit ? 2 : 1), rnd); landed(d); f.hp = Math.max(0, f.hp - d); stage.foeHurt(g === 'perfect' || crit, i % 2 ? -1 : 1); ui.float?.('foe', d, crit ? 'crit' : g); ui.hit?.(g, crit); ui.bars?.(f); }); }
      if (sp.heal) { heal(f.myMax * sp.heal); if (!sp.hurts) await ui.pause?.(.7); } if (sp.stun && f.hp > 0 && rnd() < sp.stun * (g === 'miss' ? 0 : g === 'ok' ? .5 : 1)) f.stunned = true; f.spellsCast = (f.spellsCast || 0) + 1; emit('spell.cast', { spell: pick.spell }); tire(Z.strike);
    }
    else if (pick.move) {
      let mv = pick.move, mixed = false; if (rnd() < X.mixup) { const l = f.moves.filter((x) => x !== mv && !f.rest[x.id] && !((x.cost || 0) * f.myMax >= f.mine)); if (l.length) { mv = l[Math.floor(rnd() * l.length)]; mixed = true; await ui.say?.(`Hic! ${mv.name}`); } }
      let g = grade(await ui.ring({ kind: 'strike', seconds: mv.ring, label: mv.name, wide: kind }), kind); if (g === 'perfect' && rnd() < X.sneeze) { g = 'good'; ui.float?.('hero', 'Achoo!', 'stun'); } const t = F.hit[g] * soft() * opener() * (mixed ? X.mixHit : 1); if (g === 'perfect') { f.perfects++; S.stats.perfect++; } f.rest[mv.id] = mv.rest + 1; if (mv.cost) f.mine = Math.max(1, f.mine - Math.round(f.myMax * mv.cost)); const own = mv.hits || 1, total = own + (rnd() < X.echo ? 1 : 0); ui.grade?.(g);
      if (g === 'perfect' && X.keepReady && mv.rest < 90) delete f.rest[mv.id]; const swing = mv.swing || WD.swing, times = (i) => hitTimes(f, { swing, item: W?.item, foe, first: !f.landed }) * (i >= own ? .5 : 1);
      await stage.heroStrike(swing, total, (i) => { if (missed(g, i)) return; const crit = rnd() < (mv.crit || 0) + ST.effect('crit') + X.crit, d = damage(ST.power() + hands, mv.hurts * times(i), mv.pierce ? 0 : m.armour, t * (crit ? 2 : 1), rnd); landed(d); f.hp = Math.max(0, f.hp - d); stage.foeHurt(g === 'perfect' || crit, i % 2 ? -1 : 1); ui.float?.('foe', d, crit ? 'crit' : g); ui.hit?.(g, crit); ui.bars?.(f); });
      emit('hit.landed', { ...who, swing, boom: !!WD.boom && swing === WD.swing, grade: g }); f.dodged = false; if (mv.guard) { f.guard = mv.guard; f.guardFor = X.guardTurns; stage.heroGuard(); } if (mv.heal) heal(f.myMax * mv.heal); if (mv.stun && f.hp > 0 && rnd() < mv.stun * (g === 'miss' ? 0 : g === 'ok' ? .5 : 1)) f.stunned = true; tire(Z.strike); ui.bars?.(f);
    }
    if (X.healing > 1 && f.mine > before && !X.noHeal) { const h = Math.min(f.myMax - f.mine, Math.round((f.mine - before) * (X.healing - 1))); f.mine += h; ui.bars?.(f); }
    /* what your gear does after your turn */
    if (f.dealt && X.drain) heal(f.dealt * X.drain); if (f.dealt && X.burn && f.hp > 0) await nip(f.dealt * X.burn, 'Burning');
    if (X.flock && f.hp > 0 && (pick.move || pick.spell || nap)) await nip(damage(ST.power(), X.flock, 0, 1, rnd), 'Peck'); if (f.hp > 0 && !easy && rnd() < X.thunder) { stage.lightning?.(); await nip(damage(ST.spellPower(), 1.1, 0, 1, rnd), 'Lightning'); }
    if (f.poisoned > 0 && f.hp > 0) { f.poisoned--; await nip(f.max * X.poisonBite / (M.boss ? 3 : 1), 'Sepsis'); } if (X.bleeds && f.turns > 0) { f.mine = Math.max(1, f.mine - Math.max(1, Math.round(f.myMax * X.bleeds))); ui.bars?.(f); }
    if (pick.snack && rnd() < X.snackKeep) { S.snacks[pick.snack]++; ui.float?.('hero', 'One more!', 'heal'); }
    if (!pick.snack && f.hp > 0 && rnd() < X.freeze) { f.stunned = true; ui.float?.('foe', 'Frozen', 'stun'); }
    f.mana = Math.min(f.manaMax, f.mana + STATS.mana.perTurn + X.manaTurn); for (const k of Object.keys(f.rest)) if (--f.rest[k] <= 0) delete f.rest[k];
    if (pet?.hp > 0 && f.hp > 0 && Object.keys(pick).length) await petTurn();
    if (f.hp <= 0) { await stage.foeDown(); return end('won'); }
    if (M.angry && !f.angry && f.hp / f.max < M.angry.below) { f.angry = true; m.power *= M.angry.power; await ui.say?.(M.angry.line, 'angry'); }
    if (surprise?.freeTurn && f.turns === 1 && (pick.move || pick.spell)) { f.stunned = false; ui.float?.('foe', 'Baffled', 'stun'); await ui.pause?.(.8); continue; }
    if (f.stunned) { f.stunned = false; ui.float?.('foe', f.charmed && f.turns === 1 ? 'Smitten' : 'Stunned', 'stun'); await ui.pause?.(.8); continue; }
    if (!easy && f.turns > 0 && (f.turns <= X.headStart || (!M.boss && rnd() < X.daydream))) { ui.float?.('foe', f.turns <= X.headStart ? 'Hasn’t seen you' : 'Distracted', 'stun'); await ui.pause?.(.8); continue; }
    // their turn
    const mv = M.moves[+weighted(Object.fromEntries(M.moves.map((x, i) => [i, x.weight])), rnd)]; if (pet?.hp > 0 && f.turns > 1 && rnd() < pet.takes) { await atPet(mv); await ui.pause?.(.15); continue; }
    const set = strikes(M, mv, level, { easy, angry: f.angry, floor, wins: S.stats.won, first: f.turns <= 1, quick: (1 + ST.effect('dodge')) * X.dodge - 1, fakes: X.fakes, rnd }); let hitMe = false; ui.tell?.(f.tired ? 'Too tired to dodge!' : mv.tell, mv.name);
    if (X.noFakes) for (const s of set) s.fake = null; const had = f.mine;
    for (const s of set) {
      const w = stage.windUp(s.seconds + (s.fake?.hold || 0)), off = f.tired ? null : await ui.ring({ kind: 'dodge', label: mv.tell, ...s }); await w; const g = f.tired ? 'miss' : gradeDodge(off, s), t = F.dodge.takes[g]; ui.tell?.(null); if (off != null) tire(Z.dodge * X.dodgeCost); if (g !== 'miss') emit('hit.dodged', { ...who, grade: g }); if (g === 'perfect') { f.perfects++; f.dodged = true; stage.heroDodge(); }
      await stage.foeStrike(1, () => { if (t <= 0) { ui.float?.('hero', 'Dodged', 'dodge'); return; } let d = Math.max(1, Math.round(hurts(m.power, mv.hurts * slip, ST.armour() + extraArmour, t, rnd) * (1 - f.guard) * hurtTimes(f, foe, M))); hitMe = true; f.felt = (f.felt || 0) + 1; if (f.shell > 0) { const held = Math.min(f.shell, d); f.shell -= held; d -= held; ui.float?.('hero', f.shell > 0 ? 'Shell' : 'Shell broken', 'dodge'); if (!d) { ui.bars?.(f); return; } }
        if (d >= f.mine && X.lifeline && !easy && lifelineReady()) { useLifeline(); d = Math.max(0, f.mine - Math.round(f.myMax * .15)); ui.float?.('hero', 'Not today', 'heal'); emit('fight.saved', { monster: foe }); } f.mine = Math.max(0, f.mine - d); stage.heroHurt(d / f.myMax); ui.float?.('hero', '-' + d, 'hurt'); ui.hurt?.(d / f.myMax); ui.bars?.(f); }); if (f.mine <= 0) break;
    }
    if (hitMe) { f.hitsTaken++; emit('hit.taken', { ...who, share: Math.round((had - f.mine) / f.myMax * 100) }); }
    if (X.thorns && f.mine < had && f.mine > 0) { const d = Math.max(1, Math.round((had - f.mine) * X.thorns)); f.hp = Math.max(0, f.hp - d); stage.foeHurt(false, 1); ui.float?.('foe', d, 'good'); ui.bars?.(f); if (f.hp <= 0) { await stage.foeDown(); return end('won'); } }
    if (X.secondWind && !f.wind && f.mine > 0 && f.mine / f.myMax < .34) { f.wind = true; if (heal(f.myMax * X.secondWind, 'gift')) await ui.say?.('Second wind!'); }
    if (f.mine <= 0 && pet?.hp > 0 && pet.saves > 0) { pet.saves--; f.mine = 1; ui.bars?.(f); stage.heroGuard(); await ui.say?.(pet.words.saved.replace('{name}', pet.name)); continue; }
    if (f.mine <= 0) { if (easy) { f.mine = 1; continue; } await stage.heroDown(); return end('lost'); }
    await ui.pause?.(.15);
  }
}
