/* =====================================================================
   FAN BOXES: earning them, and what the universe votes into them.
   No drawing here.     Data: content/fan-box.js · guide: docs/FAN-BOXES.md

   A Fan Box waits with the other Loot Boxes. When it's opened (only in a Safe
   Room, js/systems/loot.js), vote() looks at how the player is doing and makes
   three candidates, their shares and the winner. That's kept on the box, so
   leaving and coming back changes nothing.
     vote(tier) → { things: [{ kind, item, mood, why, share, ... }], win: [0], pick, crowd }
   kind: 'weapon' and 'armour' (with tier, level, fx), 'snack' (with n), 'look', 'odd'
   ===================================================================== */
import FAN from '../../content/fan-box.js'; import ITEMS from '../../content/items.js'; import LOOT from '../../content/loot-boxes.js'; import MON from '../../content/monsters.js'; import WARD from '../../content/customize/wardrobe.js'; import ODDMENTS from '../../content/oddments.js';
import { S, save, extra } from '../core/save.js'; import { on } from '../core/events.js'; import * as ST from '../core/stats.js'; import * as LT from './loot.js'; import * as MG from './magic.js'; import { owned } from './oddments.js'; import { owns } from '../customize/closet.js'; import { gold } from './gold.js'; import { dish } from './food.js'; import { weighted, allFit } from '../util.js';
const TIERS = Object.keys(LOOT.tiers), PLACES = ['weapon', ...Object.keys(ITEMS.slots)], mine = () => { const m = extra('fans', { n: {} }); m.n ||= {}; return m; }, HOUR = 36e5;

/* ---------- how the player is doing: the words `when` and the lines in content/fan-box.js can use ---------- */
/* what an ordinary Bronze thing is worth in each place, to compare places with each other */
const NORMAL = Object.fromEntries(PLACES.map((p) => { const l = (p === 'weapon' ? Object.values(ITEMS.weapons).filter((d) => !d.always).map((d) => d.power) : Object.values(ITEMS.armour).filter((d) => d.slot === p).map((d) => d.armour)).sort((a, b) => a - b); return [p, l[Math.floor(l.length / 2)] || 1]; }));
export const inPlace = (p) => ST.byId(S.worn[p]);
export const FACTS = {
  health: () => Math.round(ST.health() / ST.maxHealth() * 100),            // in %
  stamina: () => Math.round(ST.stamina() / ST.maxStamina() * 100),         // in %
  mana: () => (ST.maxMana() > 0 && ST.knownSpells().length ? Math.round(ST.mana() / ST.maxMana() * 100) : null),   // in %. Nobody without spells fits a `mana` line
  meals: () => Object.entries(S.snacks).reduce((n, [k, v]) => n + (ITEMS.snacks[k]?.heals > 0 ? v : 0), 0),   // things in the bag that heal
  gold: () => gold(), level: () => S.hero.level, floor: () => S.floor.number,
  empty: () => PLACES.filter((p) => p !== 'weapon' && !inPlace(p)).length,  // places with no armor on
  armed: () => !!ST.weapon(), weaponBehind: () => S.hero.level - (ST.weapon()?.level ?? S.hero.level),
  won: () => S.stats.won, lost: () => S.stats.lost, streak: () => S.hero.streak || 0,
  justLost: () => !!mine().lost && Date.now() - mine().lost.at < 3 * HOUR, justFled: () => Date.now() - (mine().fled || 0) < 3 * HOUR,
  monster: () => MON[mine().lost?.by]?.name || null,                       // who beat you last
  sneaky: () => (S.counts['ambush.made'] || mine().crept || 0) >= 3,       // has caught things unaware
  catches: () => MG.catchesWorn(null), oddments: () => owned().length, species: () => S.hero.species, class: () => S.hero.class,
};
export const facts = () => Object.fromEntries(Object.entries(FACTS).map(([k, f]) => [k, f()]));

/* ---------- one candidate ---------- */
const one = (l, rnd) => l[Math.floor(rnd() * l.length)], times = (tier) => 1 + TIERS.indexOf(tier);
const worstPlace = () => PLACES.map((p) => [p, ST.worthOf(inPlace(p)) / NORMAL[p]]).sort((a, b) => a[1] - b[1])[0][0];
/* better: what you "need" always beats what you're wearing there */
function gear(G, tier, better, rnd) {
  const bare = PLACES.filter((p) => p !== 'weapon' && !inPlace(p)), place = G.gear === 'worst' ? worstPlace() : G.gear === 'empty' ? one(bare, rnd) : G.gear === 'any' ? one(PLACES, rnd) : G.gear; if (!place) return null;
  const ids = (place === 'weapon' ? LT.weaponIds : LT.armourIds.filter((id) => ITEMS.armour[id].slot === place)).filter((id) => LT.mayHold(id, tier, S.floor.number)); if (!ids.length) return null;
  const make = (level) => { const item = one(ids, rnd), r = MG.rollFx({ item, tier, wants: G.powers, catches: G.catches, always: !!(G.powers || G.catches) }, rnd); return { kind: place === 'weapon' ? 'weapon' : 'armour', item, tier, level, ...(r?.fx ? { fx: r.fx } : {}), ...(r?.wild ? { wild: true } : {}) }; };
  for (let i = 0; i < 12; i++) { const it = make(Math.max(1, S.hero.level) + (i > 5 ? 1 : 0)); if (!better || LT.gain(it) > 0) return { ...it, place }; } return null;
}
function thing(L, tier, mood, rnd) {
  const G = L.gives; if (G.gear) return gear(G, tier, mood === 'need', rnd);
  if (G.snack) { const l = G.snack.filter((id) => dish(id)); return l.length ? { kind: 'snack', item: one(l, rnd), n: (G.n || 1) * times(tier) } : null; }
  if (G.look) { const l = WARD.items.filter((i) => i.get?.box && TIERS.indexOf(i.get.box) <= TIERS.indexOf(tier) + 1 && (G.look === true || [].concat(G.look).includes(i.slot)) && !owns(i.id)); return l.length ? { kind: 'look', item: one(l, rnd).id } : null; }
  if (G.odd) { const w = Object.fromEntries((G.odd === true ? Object.keys(ODDMENTS) : [].concat(G.odd)).filter((id) => ODDMENTS[id]).map((id) => [id, (ODDMENTS[id].rare ? 1 : 5) * (S.ext.oddments?.[id] ? .3 : 1)])); return { kind: 'odd', item: weighted(w, rnd) }; }
  return null;
}
/* the line that says why. One with a word that has no answer is left out */
const tell = (L, F, rnd) => { const l = L.why.filter((w) => [...w.matchAll(/\{(\w+)\}/g)].every(([, k]) => F[k] != null)); return (one(l.length ? l : L.why, rnd) || '').replace(/\{(\w+)\}/g, (_, k) => (typeof F[k] === 'number' ? F[k].toLocaleString('en-US') : F[k] ?? '')); };
function candidate(mood, tier, F, had, rnd) {
  const left = FAN[{ need: 'needs', troll: 'trolls', whim: 'whims' }[mood]].filter((L) => allFit(F, L.when)); while (left.length) { const id = weighted(Object.fromEntries(left.map((L, i) => [i, L.weight || 1])), rnd), [L] = left.splice(+id, 1), t = thing(L, tier, mood, rnd); if (t && !had.some((h) => h.item === t.item)) return { ...t, mood, id: L.id, L }; } return null;
}

/* ---------- the vote ---------- */
const order = (l, W, rnd) => { const left = [...l], out = []; while (left.length) { const i = +weighted(Object.fromEntries(left.map((t, i) => [i, W[t.mood] || 1])), rnd); out.push(left.splice(i, 1)[0]); } return out; };
export function vote(tier, rnd = Math.random) {
  const F = facts(), l = []; for (const m of ['need', 'troll', 'whim']) { const t = candidate(m, tier, F, l, rnd); if (t) l.push(t); }
  const best = order(l, FAN.moods[tier], rnd), a = 40 + Math.floor(rnd() * 32), rest = 100 - a, b = Math.max(Math.ceil(rest / 2), Math.min(a - 1, Math.round(rest * (.5 + rnd() * .4)))), shares = best.length > 2 ? [a, b, rest - b] : best.length > 1 ? [a > 50 ? a : 100 - a, a > 50 ? rest : a] : [100];
  best.forEach((t, i) => { t.share = shares[i]; t.why = tell(t.L, { ...F, share: t.share, place: FAN.places[t.place] || null }, rnd); delete t.L; delete t.place; });
  const things = best.map((t, i) => [rnd(), t, i]).sort((x, y) => x[0] - y[0]), n = Math.min(best.length, FAN.prizes[tier] || 1), pick = best.length > 1 && rnd() < (FAN.youPick[tier] || 0), C = FAN.crowd;
  return { things: things.map((x) => x[1]), win: Array.from({ length: n }, (_, i) => things.findIndex((x) => x[2] === i)), pick, crowd: `${(C.from + rnd() * (C.to - C.from)).toFixed(1)} ${one(C.words, rnd)}` };
}

/* ---------- earning ---------- */
export const give = (tier = weighted(FAN.tiers)) => LT.giveBox(['fan', tier], FAN.words.earned);
export function startFans({ news = () => { } } = {}) {
  const st = mine(), old = S.ext.social;
  /* until December 26, 2026 friends voted. A vote that was running, and boxes that waited for one, come out as Fan Boxes now, so nobody loses any */
  if (old?.vote) { const t = old.vote.options?.[0]?.tier; delete old.vote; give(LOOT.boxes.fan.tiers[t] ? t : undefined); } for (let i = Math.min(9, st.waiting || 0); i > 0; i--) give(); delete st.waiting; save();
  on('*', (f, name) => { const every = FAN.earn[name]; if (!every || (name === 'floor.cleared' && f.number < 1)) return; st.n[name] = (st.n[name] || 0) + 1; save(); if (st.n[name] % every) return; if (give()) news(FAN.words.news); });
  on('fight.lost', (f) => { if (!f.easy) { st.lost = { by: f.monster, at: Date.now() }; save(); } }); on('fight.fled', (f) => { if (!f.easy) { st.fled = Date.now(); save(); } }); on('ambush.made', () => { st.crept = (st.crept || 0) + 1; });
}
