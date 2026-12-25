/* The sums: health, power, armour, XP, and what a weapon or a monster is worth at its level. No drawing here. */
import SET from '../../content/settings.js'; import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import MONSTERS from '../../content/monsters.js';
import { S } from './save.js'; import { clamp } from '../util.js';
const H = SET.hero;
export const defOf = (it) => it && (ITEMS.weapons[it.item] || ITEMS.armour[it.item]);
export const worthOf = (it) => { const d = defOf(it); return d ? Math.round((d.power ?? d.armour) * (LOOT.tiers[it.tier]?.power || 1) * (1 + .12 * ((it.level || 1) - 1)) * 10) / 10 : 0; };
export const byId = (id) => S.bag.find((i) => i.id === id) || null;
export const weapon = () => byId(S.worn.weapon);
export const weaponId = () => weapon()?.item || 'bare_hands';
export const maxHealth = (level = S.hero.level) => H.health[0] + H.health[1] * (level - 1);
export const health = () => (S.hero.health == null ? maxHealth() : S.hero.health);
export const setHealth = (v) => { S.hero.health = clamp(Math.round(v * 10) / 10, 0, maxHealth()); };
export const healthShare = () => Math.round(health() / maxHealth() * 100);
export const power = () => H.power[0] + H.power[1] * (S.hero.level - 1) + worthOf(weapon());
export const armour = () => ['head', 'body', 'back', 'hands'].reduce((n, s) => n + worthOf(byId(S.worn[s])), 0);
export const xpNeeded = (level = S.hero.level) => H.xpForLevel(level);
export function monsterAt(id, level) { const m = MONSTERS[id], k = 1 + m.growth * (level - 1), xp = Math.round(m.xp * (1 + .16 * (level - 1)) * (1 + Math.max(0, level - S.hero.level) * SET.fights.xpPerLevelGap)); return { id, level, name: m.name, maxHealth: Math.round(m.health * k), power: m.power * k, armour: m.armour * k, xp }; }
