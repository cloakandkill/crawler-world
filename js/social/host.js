/* What the game offers the social part ("the host", listed in docs/SOCIAL.md), and small things the
   social part changes in the game: perks, pictures, rewards. Only js/social/start.js uses this file. */
import { S, save, extra } from '../core/save.js'; import { emit } from '../core/events.js'; import * as ST from '../core/stats.js'; import * as LT from '../systems/loot.js'; import { viewers } from '../systems/show.js'; import { gold, addGold, amount } from '../systems/gold.js';
import { visible } from '../core/visible.js'; import { snap, itemPic } from '../view/snap.js'; import { makeHero, lookOf } from '../view/hero.js'; import { slim } from '../customize/look.js'; import { packGear, openGear } from '../customize/gear.js'; import SET from '../../content/settings.js'; import LOOT from '../../content/loot-boxes.js'; import THEME from '../../content/theme.js'; import { hash32, clamp, dist } from '../util.js'; import { FL } from '../floor.js'; import { ME } from '../walk.js'; import { WM } from '../map/worldmap.js'; import { RM, roomFor } from '../rooms.js'; import { trip } from '../systems/trip.js'; import { sealed } from './fans.js'; import { testing } from '../dev/flag.js'; import DEVMODE from '../../content/devmode.js';
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', CARDS = ['pink', 'acid', 'cyan', 'amber', 'green', 'red'].filter((c) => THEME.inks[c]);
export const store = () => extra('social', {});
export const code = () => (store().code ||= Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => LETTERS[x % LETTERS.length]).join(''));
/* ---------- pictures: drawn once by the game, then put into every <img data-pic> that waits for them ---------- */
const pics = new Map();
function pic(key, make, size, extra = '') { if (!pics.has(key)) { pics.set(key, ''); make().then((u) => { pics.set(key, u); if (u) document.querySelectorAll(`img[data-pic="${key}"]`).forEach((i) => { i.src = u; }); }); } const u = pics.get(key); return `<img data-pic="${key}" alt="" width="${size}" height="${size}" ${extra}${u ? ` src="${u}"` : ''}>`; }
/* a look travels as a map: what differs from the plain hero (slim in js/customize/look.js). { id } is an old ready-made one */
export const lookOut = (l, worn) => { if (!l) return null; const o = slim(l), g = worn && packGear(worn); delete o.gear; if (g) o.gear = g; return o; }, lookIn = (l) => { const o = lookOf(l && Object.keys(l).length > 1 ? l : l?.id); delete o.gear; return o; }, wornIn = (l) => openGear(l?.gear);      // `gear`: what they're wearing, as one short text
const face = (look, size, uid) => { const L = lookIn(look), G = wornIn(look), id = hash32(JSON.stringify(L) + (look?.gear || '')).toString(36); return `<span class="cwFace" style="width:${size}px;height:${size}px;background:var(--ink-${CARDS[hash32(String(uid || id)) % CARDS.length]})">${pic('face-' + id, () => snap('f:' + id, () => makeHero(L, G, { detail: 'map' }), { yaw: .35, face: true, pitch: .04 }), size)}</span>`; };
/* ---------- things ---------- */
const raw = (it) => ({ item: it.item, tier: it.tier, level: it.level });
const known = (r) => !!(r && typeof r.item === 'string' && ST.defOf(r) && Object.hasOwn(LOOT.tiers, r.tier));
const tidy = (r) => ({ item: r.item, tier: r.tier, level: clamp(Math.round(+r.level) || 1, 1, SET.hero.maxLevel + 1) });
export const nameOf = (r) => `${LOOT.tiers[r.tier].name} ${ST.defOf(r).name}`;
export const describe = (r) => { if (!known(r)) return null; const t = tidy(r); return { name: ST.defOf(t).name, tier: t.tier, sub: `Level ${t.level} · ${ST.defOf(t).power != null ? 'Power' : 'Armor'} ${ST.worthOf(t)}`, icon: pic(`item-${t.item}-${t.tier}`, () => itemPic(t), 54) }; };
const worn = (id) => Object.values(S.worn).includes(id);
function boxOf(box, tier) { const B = LOOT.boxes[box]; if (!B) return null; const T = Object.keys(LOOT.tiers); for (let i = T.indexOf(tier); i >= 0; i--) if (B.tiers[T[i]]) return [box, T[i]]; return [box, Object.keys(B.tiers)[0]]; }

/* for the party's way to you (js/social/mates.js): the closest door, the way you're walking, whether you're visiting */
function nearDoor(within) { const c = RM.place?.lat != null ? RM.place : FL.places.filter((p) => ['safeRoom', 'settlement'].includes(p.kind) && dist(p.x, p.z, ME.x, ME.z) < within).sort((a, b) => a.d - b.d)[0]; return c && S.floor.number > 0 ? { lat: c.lat, lon: c.lon, room: roomFor(c) } : null; }
let way = null, ways = 0; function route() { if (!ME.route?.length) { way = null; return null; } if (ME.route !== way) { way = ME.route; ways++; } return { id: ways, points: way.map(([x, z]) => WM.toGeo(x, z)) }; }
export function makeHost(game, { toast, badge, opened, ready }) {
  return {
    me: () => ({ name: (testing() ? DEVMODE.online.mark : '') + (S.hero.name || 'Crawler'), code: code(), level: S.hero.level, floor: S.floor.number, viewers: viewers(), gold: gold(), hp: clamp(Math.round(ST.healthShare()), 0, 100), weapon: ST.weapon() ? ST.defOf(ST.weapon()).name : 'Bare hands', look: lookOut(S.hero.look, LT.wornItems()), cls: '' }),
    gold: addGold,
    bag: () => S.bag.filter((i) => !worn(i.id) && !i.loved && known(i)).map((i) => ({ iid: i.id, ...describe(i) })),
    takeItem(iid) { const it = ST.byId(iid); if (!it) return null; for (const [slot, id] of Object.entries(S.worn)) if (id === iid) LT.takeOff(slot); S.bag = S.bag.filter((x) => x.id !== iid); save(); return raw(it); },
    giveItem(r, iid) { if (!known(r)) return false; if (!ST.byId(iid)) LT.addItem({ ...tidy(r), id: iid }); return true; },
    showItem: describe,
    /* hands out a reward line from a content file and says what it was */
    give(r, why) {
      const out = [], names = { gift: 'A care package', party: 'From your party', contract: 'Guild contract', topten: 'The Top Ten', duel: 'A duel', raid: 'A party boss' };
      if (r.gold) { const n = amount(r.gold); addGold(n); out.push(`${n} gold`); } if (r.xp) { const n = amount(r.xp); game.gainXp(n); out.push(`${n} XP`); } if (r.heal) { ST.setHealth(ST.maxHealth()); save(); out.push('Full health'); }
      if (r.box) { const b = boxOf(r.box, r.tier); if (b) { LT.giveBox(b, names[why] || ''); out.push(`${LOOT.tiers[b[1]].name} ${LOOT.boxes[b[0]].name}`); } } return out.join(', ');
    },
    fanBox(things, win, votes) { const ok = things.map((r) => (known(r) ? tidy(r) : null)); if (!ok[win]) return ''; const w = ok[win], l = ok.filter(Boolean), b = sealed(l, l.indexOf(w), votes); return b ? `${LOOT.tiers[b.tier].name} ${LOOT.boxes.fan.name}` : ''; },
    visible, nearDoor, route, trip,
    inSafeRoom: () => game.view() === 'room', busy: () => !['map', 'room'].includes(game.view()), store, save: () => save(), emit, close: () => game.social?.SOC.close(), avatar: face, toast, badge, opened, ready,
  };
}
