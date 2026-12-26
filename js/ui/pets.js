/* The Pets screen, the Cage Room, the keeper's counter for pets, and the news. Words and numbers: content/pets.js
   what they do: js/systems/pets.js · how it looks: css/pets.css · guide: docs/PETS.md · to look at it without playing: pets.html */
import D from '../../content/pets.js'; import ITEMS from '../../content/items.js'; import { el, icon, sheet, toast, banner } from './ui.js'; import { MENU_ROWS } from './screens.js'; import { SHOP_TABS, coins } from './shop.js'; import { foodPic } from '../view/food-art.js'; import { into } from '../view/snap.js';
import * as P from '../systems/pets.js'; import * as ST from '../core/stats.js'; import { gold } from '../systems/gold.js'; import { petPic, petModel, Follower } from '../view/petview.js'; import { sfx } from '../audio.js'; import { ME } from '../walk.js'; import { S as U } from '../map/worldmap.js';
const W = D.words, say = P.say, ink = (c) => `--pc:var(--ink-${c})`, pic = (p, cls = '') => into(el('img.petpic' + cls, { alt: '' }), petPic(p));
const bar = (cls, k, label) => el('div.bar' + cls, { role: 'img', 'aria-label': label }, el('i', { style: `width:${Math.round(k * 100)}%` }));
const heartsRow = (n) => el('span.hearts', { role: 'img', 'aria-label': `${n} of ${D.bond.hearts.length} hearts` }, D.bond.hearts.map((_, i) => { const h = icon('heart'); if (i < n) h.classList.add('on'); return h; }));
const doing = (w) => el('div.petpower', {}, el('span.head', {}, w.name), el('small', {}, w.about));
const givesWords = (g = {}) => [g.power && `+${Math.round(g.power * 100)}% damage`, g.health && `+${Math.round(g.health * 100)}% health`, g.xp && `+${Math.round(g.xp * 100)}% XP`].filter(Boolean).join(', ');
let body = null, panel = null;   // panel: 'food', 'collar', 'name' or nothing

/* ---------- the one that's with you ---------- */
function card(p) {
  const K = P.kindOf(p), full = P.room(p) <= 0, name = panel === 'name' ? naming(p) : el('button.petname', { 'aria-label': `Rename ${p.name}`, onclick: () => { sfx('tap'); panel = 'name'; draw(); } }, el('span.head', {}, p.name), icon('pencil'));
  const down = P.down(p), max = P.maxHealth(p);
  return el('div.petcard', { style: ink(K.ink) }, el('div.ptop', {}, pic(p, down ? '.down' : ''), el('div.g', {}, name, el('small', {}, `${K.name} · ${D.jobs[K.job]}`),
    p.tame ? [el('div.plv', {}, el('b', {}, `Level ${p.level}`), heartsRow(P.hearts(p))), bar('.pxp', P.progress(p), 'To the next level'), el('div.php', {}, bar('.php', p.hp, 'Health'), el('small', {}, `${Math.ceil(max * p.hp)} / ${max}`))]
      : [el('div.plv', {}, el('b', {}, W.trust)), bar('.ptrust', p.trust / D.winning.trust, `${W.trust}: ${Math.round(p.trust / D.winning.trust * 100)}%`)])),
  p.tame ? null : el('p.pnote', {}, W.wild), down ? el('p.pnote.bad', {}, say(W.out, { name: p.name, time: `in ${P.duration(P.backIn(p))}` })) : null, p.tame && P.atTop(p) && !P.grown(p) ? el('p.pnote.dim', {}, say(W.tellCap, { level: p.level })) : null,
  el('div.pacts', {}, down && P.owns('critter_balm') ? el('button.btn', { onclick: () => { if (P.balm(p)) { sfx('heal'); draw(); } } }, `Use balm (${P.owns('critter_balm')})`) : el('button.btn' + (panel === 'food' ? '.on' : ''), { disabled: down, onclick: () => { sfx('tap'); panel = panel === 'food' ? null : 'food'; draw(); } }, 'Feed'), p.tame ? el('button.btn.plain', { onclick: () => { sfx('tap'); panel = panel === 'collar' ? null : 'collar'; draw(); } }, 'Collar') : null, el('button.btn.plain', { onclick: () => { sfx('card'); panel = null; P.take(p.id); draw(); } }, W.putAway)),
  panel === 'food' ? food(p, full) : panel === 'collar' ? collars(p) : null, el('p', {}, K.about),
  doing(K.power1), P.grown(p) ? doing(K.power2) : el('div.petpower.later', {}, el('span.head', {}, icon('lock'), `Level ${D.levels.grown}: ${K.power2.name}`), el('small', {}, K.power2.about)));
}
function naming(p) { const i = el('input.pname', { value: p.name, maxlength: 16, 'aria-label': 'Name', autocomplete: 'off', onkeydown: (e) => { if (e.key === 'Enter') ok(); } }), ok = () => { P.rename(p, i.value); sfx('tap'); panel = null; draw(); }; setTimeout(() => i.focus?.(), 60); return el('div.pnaming', {}, i, el('button.btn', { onclick: ok }, 'OK')); }
function food(p, full) {
  if (full) return el('p.pnote', {}, say(W.full, { time: P.duration(P.hungryIn(p)) })); const l = P.larder(p, ITEMS.snacks); if (!l.length) return el('p.pnote', {}, W.nofood);
  return el('div.pfood', {}, l.map((f) => el('button.pbite' + (f.loves ? '.loves' : ''), { onclick: () => { const r = P.feed(p, f); if (!r.ok) return draw(); sfx('munch'); FOLLOW?.happy(); if (P.room(p) <= 0) panel = null; draw(); body.querySelector('.petpic')?.classList.add('hop'); } }, f.thing ? icon(D.things[f.id].icon) : el('img.dish', { src: foodPic(f.id), alt: '' }), el('span', {}, f.name), f.loves ? icon('heart') : null, el('b', {}, `×${f.n}`))));
}
const collars = (p) => el('div.pfood', {}, Object.entries(D.things).filter(([id, t]) => t.slot === 'collar' && P.owns(id)).map(([id, t]) => el('button.pbite' + (p.collar === id ? '.on' : ''), { onclick: () => { sfx('card'); P.wear(p, id); draw(); } }, el('i.swatch', { style: `background:${t.colour}` }), el('span', {}, t.name, t.gives ? el('small', {}, givesWords(t.gives)) : null), p.collar === id ? icon('check') : null)));

/* ---------- the screen ---------- */
function draw() {
  if (!body) return; const m = P.mine(), p = P.current(), rest = m.list.filter((x) => x !== p && D.kinds[x.kind]);
  body.replaceChildren(...[m.keys.length ? el('button.row.on', { onclick: () => { close?.(); cageRoom(); } }, icon('key'), el('div.g', {}, el('div.head', {}, W.key.go), el('small', {}, m.keys.length > 1 ? say(W.menu.keys, { n: m.keys.length }) : W.menu.key))) : null, p ? card(p) : m.list.length ? el('p.dim', {}, 'Nobody’s with you. Take one out of the carrier.') : m.keys.length ? null : el('p.dim', {}, W.menu.none),
    rest.length ? el('div.label.dim', { style: 'margin-top:10px' }, W.carrier) : null, ...rest.map((x) => el('button.row.pcarried', { style: ink(D.kinds[x.kind].ink), onclick: () => { sfx('open'); panel = null; P.take(x.id); draw(); } }, pic(x), el('div.g', {}, el('div.head', {}, x.name), el('small', {}, x.tame ? `Level ${x.level} · ${D.kinds[x.kind].name}` : `Wild · ${D.kinds[x.kind].name}`)), el('span.pout', {}, W.takeOut)))].filter(Boolean));
}
let close = null;
export function petsScreen() { panel = null; body = el('div.rows.pets', { style: 'gap:10px' }); draw(); const s = sheet({ title: 'Pets', cls: '.petsheet', body, onclose: () => { body = close = null; } }); close = s.close; return s; }

/* ---------- the cages behind the boss ---------- */
export function cageRoom() {
  const kinds = P.cages(); if (!kinds.length) return petsScreen(); let at = kinds[0]; const doors = el('div.cages'), info = el('div.cageinfo'), open = el('button.btn', { onclick: () => { const p = P.openCage(at); if (!p) return; sfx('gate'); s.close(); petsScreen(); FOLLOW?.happy(); } }, W.room.open);
  const show = () => { doors.replaceChildren(...kinds.map((k) => el('button.cage' + (k === at ? '.on' : ''), { style: ink(D.kinds[k].ink), 'aria-label': D.kinds[k].name, 'aria-pressed': k === at, onclick: () => { sfx('tap'); at = k; show(); } }, pic({ kind: k }), el('i.bars')))); const K = D.kinds[at]; info.setAttribute('style', ink(K.ink)); info.replaceChildren(el('div.head', {}, K.name), el('span.pjob', {}, D.jobs[K.job]), el('p', {}, K.about), doing(K.power1), el('div.petpower.later', {}, el('span.head', {}, icon('lock'), `Level ${D.levels.grown}: ${K.power2.name}`), el('small', {}, K.power2.about))); };
  const s = sheet({ title: W.room.title, cls: '.petsheet', body: el('div.rows.pets', { style: 'gap:12px' }, el('p', {}, W.room.one), doors, info, el('p.dim', {}, W.room.sure)), foot: open, back: W.room.later }); show(); return s;
}

/* ---------- at the counter ---------- */
SHOP_TABS.push({ id: 'pets', label: 'Pets', draw: (room, tools) => el('div.rows.pets', {}, Object.entries(D.things).filter(([, t]) => t.price).map(([id, t]) => { const has = P.owns(id), worn = t.slot === 'collar' && has, price = ST.buyPrice(t.price);
  return el('button.row.pbuy' + (!worn && price > gold() ? '.poor' : ''), { disabled: worn, onclick: () => { const r = P.buy(id); if (!r.ok) { sfx('miss'); return tools.say(r.why === 'broke' ? `You’re ${r.short} gold short. I can count, it’s the job.` : 'You have that one.'); } sfx('coin'); tools.say(t.slot === 'collar' ? 'It’ll look better on them than it did on me.' : 'I had one. I’m not sorry.'); tools.purse(); tools.redraw(); } }, t.slot === 'collar' ? el('i.swatch', { style: `background:${t.colour}` }) : icon(t.icon), el('div.g', {}, el('div.head', {}, t.name), el('small', {}, [givesWords(t.gives), t.xp && `+${t.xp} XP`].filter(Boolean).join(', ') || t.about), t.gives || t.xp ? el('small.dim', {}, t.about) : null), t.slot !== 'collar' && has ? el('span.own', {}, '×' + has) : null, worn ? icon('check') : coins(price)); })) });

/* ---------- news ---------- */
export function tell(n) {
  const v = { ...n }; if (n.what === 'key') return banner({ level: true, kick: W.room.kick, name: W.key.name, say: `${W.key.say} It’s in the Menu, under Pets.` }); if (n.what === 'won') return banner({ level: true, kick: W.wonKick, name: n.name, say: say(W.won, v) }); if (n.what === 'grown') { const p = P.byId(n.id); return banner({ level: true, kick: W.grownKick, name: n.name, say: p ? `${P.kindOf(p).power2.name}: ${P.kindOf(p).power2.about}` : '' }); }
  const p = P.byId(n.id), t = { up: W.up, heart: W.heart, back: W.back, brought: W.brought, out: W.out }[n.what]; if (t) toast(say(t, { ...v, time: p?.downAt ? `in ${P.duration(P.backIn(p))}` : 'soon' }), 3.4);
}

/* ---------- joining the game ---------- */
let FOLLOW = null;
export function join(game) {
  const { g, S, world, RM, F } = game, map = new Follower({ add: (o) => world.scene.add(o), remove: (o) => world.scene.remove(o), near: 1.75 }), room = new Follower({ add: (o) => RM.view.scene.add(o), remove: (o) => RM.view.scene.remove(o), near: 1.35 }); FOLLOW = map; let view = 'map';
  const out = () => { const p = P.current(); return p && !P.down(p) ? p : null; };
  MENU_ROWS.unshift(() => { const m = P.mine(), p = P.current(); return ['paw', 'Pets', m.keys.length ? (m.keys.length > 1 ? say(W.menu.keys, { n: m.keys.length }) : W.menu.key) : p ? `${p.name}, ${p.tame ? `level ${p.level}` : 'wild'}` : m.list.length ? W.carrier : W.menu.none, petsScreen]; });
  g.pet = {
    forFight: () => P.forFight(), over: P.over, model: () => { const p = P.helping(); return p && { model: petModel(p), size: P.sizeOf(p) }; },
    frame(dt, v, x, z, dir) { if (v !== view) { (view === 'map' ? map : room).drop(); view = v; FOLLOW = v === 'map' ? map : room; } FOLLOW.frame(dt, S.sceneDone && S.floor.number > 0 ? out() : null, x, z, dir); },
    shift: (dx, dz) => map.shift(dx, dz), tapped(x, y, vw, vh) { const o = map.o; if (!o) return false; const s = world.screen(o.position.x / U, .6, o.position.z / U, vw, vh); if (!s.front || Math.hypot(s.x - x, s.y - y) > 26) return false; sfx('open'); petsScreen(); return true; }, open: petsScreen,
  };
  const calm = () => ['map', 'room'].includes(game.view()) && !g.fighting && !document.querySelector('.cut, .scene, #start, #boxshow, #floorcard, #fight, #toast, #banner');
  if (S.sceneDone) P.catchUp((n) => { const d = F.floorDef(n) || {}; return [d.boss, ...(d.rules || []).flatMap((r) => (r.use === 'bosses' ? r.list || [] : []))].filter(Boolean); });
  let wait = []; setInterval(() => { P.second({ mode: ME.mode, tooFast: ME.tooFast, fighting: g.fighting, calm: calm(), foods: ITEMS.snacks }); wait.push(...P.news()); if (wait.length && calm() && !document.querySelector('.shop')) { tell(wait.shift()); if (body) draw(); } }, 1000); game.pets = { P, open: petsScreen, cages: cageRoom };
}
