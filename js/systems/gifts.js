/* What your species, class and magic gear do for you. The words are `gift.about` in content/species.js and
   content/classes.js; the effect is `gift.does`, made of the pieces below (guide: docs/ADD-A-CLASS.md).
   Gear uses the same pieces, in content/effects.js (guide: docs/MAGIC-GEAR.md).
     fx()            everything you have at the moment, added up
     fx().viewers    e.g. 1.3; a thing you don't have reads as "no change" */
import CLASSES from '../../content/classes.js'; import SPECIES from '../../content/species.js'; import ITEMS from '../../content/items.js'; import SET from '../../content/settings.js'; import { S } from '../core/save.js'; import * as ST from '../core/stats.js'; import { hash32 } from '../util.js'; import * as MG from './magic.js';
/* the pieces. kind: times = 1.3 means 30% more, two of them multiply · plus = adds up · list = both lists · yes = on or off */
export const PIECES = {
  armour: ['plus', 'extra armour, at level 1'], armourPerLevel: ['plus', 'extra armour for each level after that'],
  firstHit: ['times', 'damage of the first hit of a fight'], lastStand: ['plus', 'more damage as your health goes down: .6 = 60% more with nearly none left'], toughLow: ['plus', 'hits hurt less as your health goes down'],
  afterDodge: ['times', 'damage of the hit after a perfect dodge'], swing: ['swing', 'damage by how a weapon is used: { thrust: 1.2 }'], against: ['list', 'more damage to some monsters: [{ who: [ids], times: 1.5 }]'], explosives: ['times', 'damage of things that go off (`boom` in content/items.js)'],
  bareHands: ['plus', 'bare hands count as a weapon this strong, growing with your level'], thorns: ['plus', 'share of the damage you take that goes back'], freeze: ['plus', 'chance for each of your turns that it loses its next one'], daydream: ['plus', 'chance that it forgets its turn'],
  headStart: ['plus', 'turns at the start of a fight before it does anything'], echo: ['plus', 'chance that your move lands once more, at half strength'], encore: ['times', 'a ghost opens the fight with a hit this strong (1 = one of yours)'],
  secondWind: ['plus', 'once a fight, when you drop under a third: this share of your health back'], healing: ['times', 'everything that heals you'], guardTurns: ['plus', 'guarding lasts this many turns more'], keepReady: ['yes', 'a perfect tap leaves the move ready to use again'],
  noFakes: ['yes', 'nothing fakes you out'], kin: ['times', 'damage from whatever you beat last, and its kind'], blasts: ['times', 'damage from monsters that throw things that go off'], move: ['moves', 'a move of its own in every fight, written like a weapon’s'],
  viewers: ['times', 'viewers gained'], xp: ['times', 'XP'], rest: ['times', 'how fast you heal while walking around'], boxChance: ['plus', 'chance of a Loot Box from ordinary monsters'], snackChance: ['plus', 'chance to find a snack after a win'], snackKeep: ['plus', 'chance that a snack isn’t used up'],
  sees: ['times', 'from how far you see names on Stairwells, Safe Rooms and bosses'], walls: ['yes', 'walls don’t hurt'],
  dodgeCost: ['times', 'stamina each dodge takes'], ambush: ['times', 'damage of your first hit on something that never saw you'], leave: ['plus', 'chance to get out of a fight'], noPounce: ['yes', 'things that catch you don’t get the first swing'], warning: ['times', 'how long something that has noticed you waits before it moves'], gold: ['times', 'gold earned'],
  mapSees: ['times', 'how far the fog on the Map clears around you'], mapStairs: ['yes', 'Stairwells near you show on the Map'], mapMonsters: ['yes', 'monsters near you show on the Map'], mapBosses: ['yes', 'bosses near you show on the Map'],
  rethink: ['yes', 'may choose a species again on any later floor'], borrow: ['yes', 'has another class’s first power, a new one each day'],
  /* ---- since magic gear ---- */
  damage: ['times', 'all your damage'], hurt: ['times', 'all damage to you'], vsBoss: ['times', 'your damage to bosses'], bossHurt: ['times', 'damage from bosses'], spellDamage: ['times', 'damage of your spells'], crit: ['plus', 'chance to hit twice as hard'],
  drain: ['plus', 'share of your damage that heals you'], burn: ['plus', 'share of your damage that lands again right after, as fire'], poison: ['plus', 'chance for each hit to poison it for three turns'], poisonBite: ['plus', 'share of its full health poison takes a turn (bosses: a third)'],
  shell: ['plus', 'a shell at the start of a fight that takes damage worth this share of your health'], lifeline: ['yes', 'once a day, a hit that would finish you leaves you standing'], noHeal: ['yes', 'nothing heals you during a fight'], bleeds: ['plus', 'share of your health lost every turn of a fight, never the last of it'],
  thunder: ['plus', 'chance each turn that lightning hits it: spell damage'], flock: ['plus', 'extra damage after each of your turns, as a share of a normal hit'], missed: ['plus', 'more damage for every hit you’ve taken in this fight, up to six'], warmup: ['plus', 'more damage for each turn of the fight, up to six'], streak: ['plus', 'more damage for each win in a row, up to ten, until you rest'], bait: ['times', 'damage for the whole fight when it came to you'], grudge: ['times', 'the first hit of a fight after you ran from one'], grudgeKind: ['plus', 'more damage for each hit on the same kind of monster, up to 40%'], 
  mixup: ['plus', 'chance that a different move comes out than the one you pressed'], mixHit: ['times', 'damage of a move that came out by mistake'], shuffle: ['yes', 'your moves swap places every turn'], sneeze: ['plus', 'chance that a perfect hit is only a good one'], doze: ['plus', 'chance each turn that you nod off and miss it'], napHeal: ['plus', 'share of your health you get back when you nod off'], caughtOut: ['plus', 'chance that it swings first'], fakes: ['times', 'how often monsters fake their swings'],
  dodge: ['times', 'time you have to dodge'], manaTurn: ['plus', 'mana every turn'], tiring: ['times', 'all stamina used, walking by tapping too'], snackPower: ['times', 'how much food and potions heal'], seen: ['times', 'from how far monsters see you'], heard: ['times', 'from how far monsters hear you'],
};
MG.usePieces(PIECES); ST.TIMES.eat = () => fx().snackPower; ST.TIMES.tire = () => fx().tiring; ST.TIMES.price = MG.priceTimes;
const NONE = { times: 1, plus: 0, yes: false };
export const speciesOf = (h = S.hero) => SPECIES[h.species] || null, classOf = (h = S.hero) => CLASSES[h.class] || null;
/* the class a Former Child Actor is playing today */
export function borrowed(h = S.hero, day = new Date()) { if (!classOf(h)?.gift.does?.borrow) return null; const l = Object.keys(CLASSES).filter((k) => !CLASSES[k].gift.does?.borrow), n = hash32(S.id + day.toDateString()); return l[n % l.length]; }
/* anything else that gives pieces: { key: () => text that changes when it does, does: () => [{ firstHit: 1.2 }] }. Skills do (js/systems/skills.js) */
export const GIVERS = [{ key: MG.wornKey, does: MG.wornDoes }];   // the first is magic gear (js/systems/magic.js)
export function gather(h = S.hero) {
  const out = { swing: {}, against: [], moves: [] }; for (const [k, [kind]] of Object.entries(PIECES)) if (kind in NONE) out[k] = NONE[kind];
  const b = borrowed(h), from = [...[speciesOf(h), classOf(h), b && CLASSES[b]].filter(Boolean).map((e) => e.gift.does || {}), ...(h === S.hero ? GIVERS.flatMap((g) => g.does()) : [])];   for (const does of from) for (const [k, v] of Object.entries(does)) { const kind = PIECES[k]?.[0]; if (kind === 'times') out[k] *= v; else if (kind === 'plus') out[k] += v; else if (kind === 'yes') out[k] = !!v; else if (kind === 'swing') for (const [s, t] of Object.entries(v)) out.swing[s] = (out.swing[s] || 1) * t; else if (kind === 'list') out[k].push(...v); else if (kind === 'moves') out.moves.push(v); }
  for (const s of classOf(h)?.likes || []) out.swing[s] = (out.swing[s] || 1) * SET.classes.likedWeapon; return out;
}
const PLAIN = gather({}); let kept = null, key = ''; export const fx = (easy) => { if (easy) return PLAIN; const k = `${S.hero.species}|${S.hero.class}|${new Date().getDate()}|${GIVERS.map((g) => g.key()).join('|')}`; if (k !== key) { kept = gather(); key = k; } return kept; };
export const forget = () => { key = ''; };
/* the stats they add: `stats` in both files. They show up on the Stats screen by themselves (docs/STATS.md) */
export const statsOf = (h = S.hero) => [speciesOf(h)?.stats || {}, classOf(h)?.stats || {}];
ST.SOURCES?.push({ id: 'species', name: 'Species', stats: () => statsOf()[0] }, { id: 'class', name: 'Class', stats: () => statsOf()[1] });
/* what bare hands are worth to somebody trained */
export const handsWorth = (level = S.hero.level) => { const b = fx().bareHands; return b ? b * (1 + .12 * (level - 1)) : 0; };
/* damage of one hit of yours: f is the fight (js/fight.js), swing how the weapon is used */
export function hitTimes(f, { swing, item, foe, first }) { const x = fx(f.easy), d = ITEMS.weapons[item] || {}; let t = (x.swing[swing] || 1) * (1 + x.lastStand * Math.max(0, 1 - f.mine / f.myMax)); if (first) t *= x.firstHit; if (d.boom) t *= x.explosives; if (f.dodged) t *= x.afterDodge;
  t *= x.damage * (1 + x.streak * MG.streak()) * (1 + x.missed * Math.min(6, f.felt || 0)) * (1 + x.warmup * Math.min(6, Math.max(0, f.turns - 1))) * (1 + Math.min(.4, x.grudgeKind * (S.kindHits?.id === foe ? S.kindHits.n : 0))); if (f.boss) t *= x.vsBoss; if (f.cameToYou) t *= x.bait; if (first && f.grudge) t *= x.grudge; for (const a of x.against) if (a.who.includes(foe)) t *= a.times; return t; }
/* and of one of theirs */
export function hurtTimes(f, foe, M) { const x = fx(f.easy); let t = 1 - x.toughLow * Math.max(0, 1 - f.mine / f.myMax); if (S.lastBeat === foe) t *= x.kin; if (M.blasts) t *= x.blasts; return t * x.hurt * (M.boss ? x.bossHurt : 1); }
