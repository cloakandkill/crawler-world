/* =====================================================================
   THE SUMS: stats, health, stamina, mana, power, armour, XP, and what a
   weapon or a monster is worth at its level. No drawing here.
   All numbers: content/stats.js, settings.js, spells.js. Guide: docs/STATS.md
   ===================================================================== */
import SET from '../../content/settings.js'; import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import MONSTERS from '../../content/monsters.js'; import STATS from '../../content/stats.js'; import SPELLS from '../../content/spells.js'; import BAG from '../../content/bag.js';
import { S } from './save.js'; import { emit } from './events.js'; import { clamp } from '../util.js';
const H = SET.hero, one = (n) => Math.round(n * 10) / 10;

/* ---------- things ---------- */
export const defOf = (it) => it && (ITEMS.weapons[it.item] || ITEMS.armour[it.item]);
export const worthOf = (it) => { const d = defOf(it); return d ? one((d.power ?? d.armour) * (LOOT.tiers[it.tier]?.power || 1) * (1 + .12 * ((it.level || 1) - 1))) : 0; };
export const byId = (id) => S.bag.find((i) => i.id === id) || null;
export const weapon = () => byId(S.worn.weapon);
export const weaponId = () => weapon()?.item || 'bare_hands';
/* the stats a thing gives: `stats` in content/items.js, more at higher tiers: { strength: 2 } */
export const statsOf = (it) => Object.fromEntries(Object.entries(defOf(it)?.stats || {}).map(([k, n]) => [k, Math.max(1, Math.round(n * (LOOT.tiers[it.tier]?.power || 1)))]));
/* things other parts of the game change: gifts.js puts in what species, class and magic gear do */
export const TIMES = { eat: () => 1, tire: () => 1, price: () => 1 };

/* ---------- the five stats ----------
   Where a stat comes from: what everybody starts with, points, worn gear, and SOURCES, which anything
   can add to. A class, for example: SOURCES.push({ id: 'class', name: 'Class', stats: () => ({ strength: 2 }), spells: () => ['heal'] }) */
export const STAT_IDS = Object.keys(STATS.stats), SOURCES = [];
SOURCES.push({ id: 'boosts', name: 'Food and drink', stats: () => { const t = {}; for (const b of boosts()) for (const [k, n] of Object.entries(b.stats || {})) t[k] = (t[k] || 0) + n; return t; } });
/* boosts that wear off: boost({ id: 'strong_tea', name: 'Strong tea', minutes: 10, stats: { strength: 3 } }). The same id again starts
   its time over instead of adding up. Real minutes, also while the game is closed */
export const boosts = (now = Date.now()) => (S.hero.boosts || []).filter((b) => b.until > now && b.until - now <= b.minutes * 6e4 + 1000);
export function boost({ id, name, minutes, stats }) { keepShare(() => { S.hero.boosts = [...boosts().filter((b) => b.id !== id), { id, name, minutes, stats, until: Date.now() + minutes * 6e4 }]; }); emit('boost.started', { id, name, minutes }); }
export const pointsAll = (level = S.hero.level) => STATS.perLevel * (level - 1) + (S.hero.extraPoints || 0);   // extraPoints: any given on top of the ones for levels
/* points put into a stat. If there are more than your level allows (somebody lowered perLevel), they're all handed back */
const put = () => { const p = S.hero.points || {}, n = STAT_IDS.reduce((a, k) => a + (p[k] || 0), 0); return n <= pointsAll() ? p : {}; };
export const pointsIn = (id) => put()[id] || 0;
export const pointsLeft = () => pointsAll() - STAT_IDS.reduce((a, k) => a + pointsIn(k), 0);
export const fromGear = (id) => Object.values(S.worn).reduce((n, w) => n + (w ? statsOf(byId(w))[id] || 0 : 0), 0);
export const parts = (id) => [['to start', STATS.start], ['points', pointsIn(id)], ['gear', fromGear(id)], ...SOURCES.map((s) => [s.name.toLowerCase(), s.stats()?.[id] || 0])].filter(([, n], i) => !i || n);
export const stat = (id) => Math.max(0, parts(id).reduce((n, [, v]) => n + v, 0));
/* what a stat is good for right now: effect('dodge') = .12 */
const FROM = Object.fromEntries(STAT_IDS.flatMap((id) => Object.entries(STATS.stats[id].gives).map(([e, each]) => [e, [id, each]])));
export const effectAt = (e, value) => { const [, each] = FROM[e], E = STATS.effects[e], v = (value - (E.whole ? 0 : STATS.start)) * each; return Math.min(E.most ?? Infinity, v); };
/* anything else that adds to an effect: MORE.push((e) => (e === 'dodge' ? .05 : 0)). Skills do (js/systems/skills.js) */
export const MORE = [];
export const effect = (e) => (FROM[e] ? Math.min(STATS.effects[e].most ?? Infinity, MORE.reduce((n, f) => n + (f(e) || 0), effectAt(e, stat(FROM[e][0])))) : 0);
/* put points in: spend({ strength: 2, charisma: 1 }). Your health and stamina keep their share of the bar */
export function spend(add) { const n = Object.values(add).reduce((a, b) => a + Math.max(0, b), 0); if (n < 1 || n > pointsLeft()) return false; const p = { ...put() }; for (const [k, v] of Object.entries(add)) if (STATS.stats[k] && v > 0) p[k] = (p[k] || 0) + v; keepShare(() => { S.hero.points = p; }); emit('stats.spent', { points: n, highest: Math.max(...STAT_IDS.map(stat)) }); return true; }
export function takeBack() { const n = pointsAll() - pointsLeft(); if (!n) return 0; keepShare(() => { S.hero.points = {}; }); emit('stats.reset', { points: n }); return n; }
export function keepShare(change) { const h = health() / maxHealth(), s = stamina() / maxStamina(), m = maxMana() ? mana() / maxMana() : 1; change(); setHealth(maxHealth() * h); setStamina(maxStamina() * s); setMana(maxMana() * m); }

/* ---------- health ---------- */
export const maxHealth = (level = S.hero.level) => Math.max(10, Math.round(H.health[0] + H.health[1] * (level - 1) + effect('health')));
export const health = () => (S.hero.health == null ? maxHealth() : Math.min(S.hero.health, maxHealth()));
export const setHealth = (v) => { S.hero.health = clamp(one(v), 0, maxHealth()); };
export const healthShare = () => Math.round(health() / maxHealth() * 100);
export const restPerMinute = () => H.restPerMinute * (1 + effect('recovery'));

/* ---------- stamina: kept in the save, so reloading or switching how you walk changes nothing ---------- */
const T = STATS.stamina;
export const maxStamina = () => Math.max(20, Math.round(T.most + effect('stamina')));
export const stamina = () => (S.hero.stamina == null ? maxStamina() : clamp(S.hero.stamina, 0, maxStamina()));
export const setStamina = (v) => { S.hero.stamina = clamp(Math.round(v * 1e4) / 1e4, 0, maxStamina()); };
export const tired = () => stamina() <= 0;
/* use some up, and say so once when it gets low and once when it's gone */
export function tire(n, how) { n *= TIMES.tire(); if (!(n > 0)) return; const was = stamina(), low = maxStamina() * T.warnAt; setStamina(was - n); const now = stamina(); if (was > 0 && now <= 0) emit('stamina.empty', { how }); else if (was > low && now <= low) emit('stamina.low', { how }); }
/* a rest in a Safe Room: { healed, minutes until it heals again } */
export const healWait = (now = Date.now()) => { const all = STATS.rest.healEveryMinutes * 6e4, left = (S.hero.healAt || 0) - now; return left <= 0 ? 0 : Math.min(left, all); };   // never longer than one full wait, whatever the phone's clock did
export function rest(now = Date.now()) { const hurt = health() < maxHealth(), can = !healWait(now), healed = hurt && can; if (healed) { setHealth(maxHealth()); S.hero.healAt = now + STATS.rest.healEveryMinutes * 6e4; } setStamina(maxStamina()); setMana(maxMana()); return { healed, hurt, wait: healWait(now) }; }

/* ---------- food and drink (`snacks` in content/items.js): heals, stamina, mana = shares of the bar · boost = { minutes, stats } ---------- */
export const canEat = (id) => { const k = ITEMS.snacks[id]; return !!(k && S.snacks[id] > 0 && ((k.heals && health() < maxHealth()) || (k.stamina && stamina() < maxStamina()) || (k.mana && mana() < maxMana()) || k.boost)); };
export function eat(id) { const k = ITEMS.snacks[id]; if (!k || !(S.snacks[id] > 0)) return null; const a = [health(), stamina(), mana()]; S.snacks[id]--; if (k.boost) boost({ id, name: k.name, ...k.boost }); setHealth(health() + maxHealth() * (k.heals || 0) * TIMES.eat()); setStamina(stamina() + maxStamina() * (k.stamina || 0)); setMana(mana() + maxMana() * (k.mana || 0)); emit('snack.eaten', { snack: id }); return { health: Math.round(health() - a[0]), stamina: Math.round(stamina() - a[1]), mana: Math.round(mana() - a[2]) }; }
/* prices with your Charisma: what you pay for something, and what you get for a thing from the bag */
export const buyPrice = (gold) => Math.max(1, Math.ceil(gold / (1 + effect('prices'))));
export const sellPrice = (it) => Math.max(1, Math.floor(worthOf(it) * TIMES.price(it) * BAG.sell.share * (BAG.sell.tiers[it.tier] || 1) * (1 + effect('prices'))));

/* ---------- mana and spells ---------- */
export const maxMana = () => Math.max(0, Math.round(effect('mana')));
export const mana = () => (S.hero.mana == null ? maxMana() : clamp(S.hero.mana, 0, maxMana()));
export const setMana = (v) => { S.hero.mana = clamp(one(v), 0, maxMana()); };
/* spells you know: by Intelligence, plus any a source hands out ({ spells: () => ['heal'] }) */
export const knownSpells = () => { const i = stat('intelligence'), more = SOURCES.flatMap((s) => s.spells?.() || []); return Object.keys(SPELLS).filter((k) => SPELLS[k].needs <= i || more.includes(k)); };

/* ---------- power and armour ---------- */
const bare = () => H.power[0] + H.power[1] * (S.hero.level - 1);
export const power = () => (bare() + worthOf(weapon())) * (1 + effect(STATS.weapons[ITEMS.weapons[weaponId()].swing] || 'swing'));
export const spellPower = () => bare() * STATS.spellPower * (1 + effect('spells'));
export const armour = () => Object.keys(ITEMS.slots).reduce((n, s) => n + worthOf(byId(S.worn[s])), 0) * (1 + effect('armour'));
/* what changes if you wear a thing: [['Damage', 24, 29], ...], only what's different */
const NUMBERS = [['Damage', power], ['Armor', armour], ['Health', () => maxHealth()], ['Stamina', maxStamina], ['Mana', maxMana]];
export function ifWorn(slot, id) { const was = S.worn[slot], all = () => [...NUMBERS.map(([n, f]) => [n, Math.round(f())]), ...STAT_IDS.map((k) => [STATS.stats[k].name, stat(k)])], a = all(); S.worn[slot] = id; const b = all(); S.worn[slot] = was; return a.map(([n, v], i) => [n, v, b[i][1]]).filter(([, x, y]) => x !== y); }

export const xpNeeded = (level = S.hero.level) => H.xpForLevel(level);
/* what beating something this level is worth to you: 1, and less and less once you've outgrown it. XP, dropped boxes and viewers all go by it */
export const worthIt = (level) => { const O = SET.fights.outgrown; return clamp(1 - O.each * (S.hero.level - level - O.from), O.least, 1); };
/* others can multiply XP: XP_TIMES.push(() => 1.2) (js/systems/days.js does) */
export const XP_TIMES = [];
/* and make ordinary monsters tougher, never bosses: FOE_TIMES.push(() => ({ power: 1.2, health: 1.1 })) */
export const FOE_TIMES = [];
export function monsterAt(id, level) { const m = MONSTERS[id], k = 1 + m.growth * (level - 1), xp = Math.max(1, Math.round(XP_TIMES.reduce((n, f) => n * f(), m.xp * (1 + .16 * (level - 1)) * (1 + Math.max(0, level - S.hero.level) * SET.fights.xpPerLevelGap) * worthIt(level)))); const [hits, holds] = m.boss ? [1, 1] : ['power', 'health'].map((w) => FOE_TIMES.reduce((n, f) => n * (f()[w] || 1), 1)); return { id, level, name: m.name, maxHealth: Math.round(m.health * k * holds), power: m.power * k * hits, armour: m.armour * k, xp }; }
/* "+12%" or "+36": an effect's amount in words */
export function amount(e, v, plus = true) { const p = STATS.effects[e].as === 'percent', n = one(p ? v * 100 : v); return `${plus && n >= 0 ? '+' : ''}${n}${p ? '%' : ''}`; }
export const words = (e, v, plus) => STATS.effects[e].text.replace('{v}', amount(e, v, plus));
