/* =====================================================================
   LEAVE EARLY OR STAY?     Run:  node tools/balance_days.mjs   (Node 20+)
                                  guide: docs/DAYS.md
   Plays whole floors with the game's own rules (fights, XP, boxes, viewers,
   gold, days) and no pictures, for somebody who plays ten minutes a day and
   somebody who plays two hours, once leaving as soon as they can and once
   staying to the last day. Prints what each has when.
     node tools/balance_days.mjs 40        40 plays of each instead of 10
     node tools/balance_days.mjs 20 boxes  only how many Loot Boxes of each tier come in on each floor, and
                                           where from (docs/LOOT-ODDS.md)
     node tools/balance_days.mjs 20 loot   the first three days: boxes an hour from every source, and how
                                           often there's something in them you'd wear
   Real people walk, chat and miss: go by the differences, not the exact numbers.
   ===================================================================== */
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), get = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
globalThis.localStorage = { getItem: () => null, setItem() { }, removeItem() { } }; globalThis.window = globalThis; globalThis.addEventListener ??= () => { }; globalThis.document = { addEventListener() { }, hidden: false };
let clock = Date.parse('2027-03-01T18:00:00'); const realNow = Date.now; Date.now = () => clock; globalThis.setTimeout = () => 0;
const PLAYS = +process.argv[2] || 10, C = async (n) => (await get('content/' + n + '.js')).default, C2 = (n) => get('content/' + n + '.js'), [SET, ITEMS, MON, FLOORS, ACH, STATS] = await Promise.all(['settings', 'items', 'monsters', 'floors/index', 'achievements', 'stats'].map(C));
const { S } = await get('js/core/save.js'), EV = await get('js/core/events.js'), ST = await get('js/core/stats.js'), LT = await get('js/systems/loot.js'), SHOW = await get('js/systems/show.js'), GOLD = await get('js/systems/gold.js'), { fight } = await get('js/fight.js'), DAY = await get('js/systems/days.js'), PACE = await get('js/systems/pace.js');
/* who turns up at a level: as whoAt in js/floor.js, which can't be read without the map */
const whoAt = (table, level) => { const far = (id) => { const l = MON[id].levels; return l ? Math.max(0, l[0] - level, level - l[1]) : 0; }, ids = Object.keys(table), near = Math.min(...ids.map(far)), ok = ids.filter((id) => far(id) === near); let k = Math.random() * ok.reduce((a, id) => a + table[id], 0); return ok.find((id) => (k -= table[id]) <= 0) || ok[0]; };
const BOXES = process.argv.includes('boxes'), LOOT = await C('loot-boxes'), TIERS = Object.keys(LOOT.tiers); let tally = null; EV.on('loot.earned', (f) => { if (!tally) return; const n = S.floor.number, from = f.box !== 'adventurer' ? f.box : f.why ? 'achievement' : 'monster'; for (const k of [n + '|all', n + '|' + from]) (tally[k] ||= {})[f.tier] = (tally[k][f.tier] || 0) + 1; });
const clean = JSON.stringify(S), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rand = (a, b) => a + Math.random() * (b - a);
EV.setBaseFacts(() => ({ floor: S.floor.number, level: S.hero.level, myHealth: ST.healthShare() })); SHOW.startShow({ say() { }, banner() { } }); GOLD.startGold({});
/* hands: about seven taps in ten land */
const acts = { heroStrike: async (s, n, hit) => { for (let i = 0; i < n; i++) hit(i); }, cast: async (sp, hit) => { for (let i = 0; i < (sp.hits || 1); i++) hit(i); }, foeStrike: async (n, hit) => { for (let i = 0; i < n; i++) hit(i); } }, stage = new Proxy(acts, { get: (o, k) => o[k] || (async () => { }) });
const TAP = (await get('js/timing.js')).pretend(), hands = { choose: async (f) => { if (f.mine < f.myMax * .3) { const s = Object.keys(S.snacks).find((k) => S.snacks[k] > 0 && ITEMS.snacks[k]?.heals); if (s) return { snack: s }; } const m = f.moves.filter((x) => !f.rest[x.id]); return { move: m[Math.floor(Math.random() * m.length)] }; }, ring: async (o) => TAP(o) }, ui = new Proxy(hands, { get: (o, k) => o[k] || (async () => { }) });
const spend = (min) => { clock += min * 6e4; for (let s = 0; s < min * 60; s++) SHOW.showTick(1); };
let loot = null;   // what came out of the boxes: counted for the `loot` report below
function dress() { while (S.boxes.length) { const got = LT.openBox(S.boxes[0].id)?.got || []; if (!loot) continue; let good = false; for (const it of got) { if (it.kind === 'snack') { loot.snack++; continue; } loot.gear++; if (it.fx?.length) loot.magic = (loot.magic || 0) + 1; if (ITEMS.weapons[it.item]?.unique || ITEMS.armour[it.item]?.unique) loot.unique = (loot.unique || 0) + 1; loot[it.tier] = (loot[it.tier] || 0) + 1; if (LT.gain(it) > 0) { loot.up++; good = true; LT.equip(it.id); } else loot.spare++; } loot.opened++; if (good) loot.good++; } for (const it of S.bag) { const s = LT.slotOf(it), now = ST.byId(S.worn[s]); if (!now || ST.worthOf(it) > ST.worthOf(now)) LT.equip(it.id); } S.bag = S.bag.filter((i) => Object.values(S.worn).includes(i.id)); let n = ST.pointsLeft(); const add = {}; for (let i = 0; n > 0; n--, i++) { const k = ST.STAT_IDS[i % 5]; add[k] = (add[k] || 0) + 1; } if (ST.pointsLeft()) ST.spend(add); }
function xp(n) { PACE.dayPlayed(); n = PACE.earn(n); S.hero.xp += n; while (S.hero.xp >= ST.xpNeeded() && S.hero.level < SET.hero.maxLevel) { S.hero.xp -= ST.xpNeeded(); S.hero.level++; ST.setHealth(ST.maxHealth() * Math.max(ST.health() / ST.maxHealth(), .75)); EV.emit('level.up', { level: S.hero.level }); } }
let hurt = 0;
async function meet(def, type, level, boss) {
  const M = MON[type], was = ST.health(); EV.emit('fight.started', { monster: type, level, levelGap: level - S.hero.level, boss: !!boss, easy: false }); const r = await fight({ foe: type, level, floor: DAY.fightsNow(def), stage, ui }); hurt = Math.max(0, was - ST.health()) / ST.maxHealth(); spend(.35 + r.turns * .1); S.stats[r.result === 'won' ? 'won' : 'lost']++;
  EV.emit(r.result === 'won' ? 'fight.won' : 'fight.lost', { monster: type, levelGap: level - S.hero.level, turns: r.turns, hitsTaken: r.hitsTaken, perfects: r.perfects, weapon: r.weapon, ownsWeapon: true, boss: !!boss, easy: false, myHealth: ST.healthShare(), spells: 0 });
  if (r.result === 'won') { xp(r.xp); if (boss) { EV.emit('boss.beaten', { monster: type, turns: r.turns, tier: M.tier }); if (M.box) LT.giveBox(DAY.bossBox(M.box), M.name, { from: type }); } else if (Math.random() < DAY.dropChance(level)) LT.giveBox(['adventurer', DAY.dropTier()], ''); } else ST.setHealth(ST.maxHealth() * .5); return r.result === 'won';
}
const strong = () => Math.round(ST.power() * ST.maxHealth() / 100);
const have = () => ({ level: S.hero.level, strong: strong(), gear: Math.round(ST.worthOf(ST.weapon()) + ST.armour()), gold: GOLD.gold(), best: S.viewers.best, follow: SHOW.followers(), line: Math.round(PACE.line() * 10) / 10, boxes: S.opened + S.boxes.length, won: S.stats.won });
/* one life. stay: goes down on the last day instead of at once · sleeps: uses "Sleep until tomorrow" when it can */
async function life({ minutes, stay, sleeps, days, upTo }) {
  const s0 = JSON.parse(clean); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, s0); clock = Date.parse('2027-03-01T18:00:00'); const out = { over: 0, lost: {} }, lairs = {}; let real = 0;
  const floor = () => FLOORS.find((f) => f.number === S.floor.number), go = (n) => { Object.assign(S.floor, { number: n, playDays: [], patron: DAY.patronAt(n), key: null, told: 0, asks: {}, arrived: S.hero.level }); EV.emit('floor.entered', { number: n, first: true }); };
  const def0 = () => floor(), down = (how) => { const f = S.floor.number, day = DAY.dayOf(); out['leave' + f] = { ...have(), day: real, fday: day, asks: (S.asked[f] || []).length }; EV.emit('floor.cleared', { number: f, day, last: DAY.lastDay(), left: def0().timerDays - day, fell: how === 'fell' }); go(f + 1); DAY.dayTick(true, clock); }; go(1);
  while (real < days) {
    real++; const start = clock, end = clock + minutes * 6e4; if (DAY.dayTick(true, clock) === 'over') { if (S.beaten[S.floor.number] && floor().next) { out.fell = (out.fell || 0) + 1; down('fell'); } else { out.over++; S.beaten[S.floor.number] = 0; go(S.floor.number); } DAY.dayTick(true, clock); }
    ST.rest(clock); while (clock < end) {
      const def = floor(); dress(); S.floor.seen = clock; const last = DAY.lastDay(), T = DAY.today(); if (ST.health() < ST.maxHealth() * .6 || ST.stamina() < 25) { spend(1); ST.rest(clock); ST.setHealth(Math.max(ST.health(), ST.maxHealth() * .6)); }
      if (def.boss && !S.beaten[def.number] && S.hero.level >= MON[def.boss].level - (S.floor.playDays.length > 3 ? 2 : 1)) { ST.rest(clock); if (await meet(def, def.boss, MON[def.boss].level, true)) S.beaten[def.number] = 1; continue; }
      if (def.boss && S.beaten[def.number] && def.next && (!stay || (last && clock > end - 9e4))) { down(); continue; }
      if (sleeps && DAY.canSleep(clock) && clock > start + 30 * 6e4) { DAY.sleep(clock); DAY.dayTick(true, clock); continue; }
      const L = S.hero.level, open = DAY.openRequests(), bosses = def.rules.filter((r) => ['bosses', 'roamers'].includes(r.use) && DAY.ruleOn(r)).flatMap((r) => r.list).filter((id) => MON[id].level <= L + 1 && (lairs[id] || 0) < real), want = open.some((r) => r.when === 'boss.beaten');
      if (bosses.length && Math.random() < (want ? .5 : .12)) { const id = bosses[bosses.length - 1]; ST.rest(clock); if (await meet(def, id, MON[id].level, true)) lairs[id] = real; continue; }
      const top = DAY.levelsNow(def), dare = Math.random() < (def.spawns.dareChance + T.dare) / 3 ? 3 : null, lv = dare ? Math.min(L + dare, top[1] + 3) : clamp(L + Math.floor(rand(-1.4, 1.5)), ...top), table = DAY.monstersNow(def), sought = open.map((r) => r.if?.monster).filter(Array.isArray).flat().filter((id) => table[id]);
      spend(.25); const type = sought.length && Math.random() < .5 ? sought[Math.floor(Math.random() * sought.length)] : whoAt(table, lv > def.levels[1] ? def.levels[1] - Math.floor(Math.random() * 4) : lv); const won = await meet(def, type, lv); const q = (out.lost['f' + def.number + 'd' + T.day] ||= [0, 0]); q[0]++; q[1] += !won; q[2] = (q[2] || 0) + hurt;
    }
    clock = start + 864e5; S.viewers.hype = 0; S.viewers.recent = {}; dress(); if (upTo.includes(real)) out['d' + real] = { ...have(), floor: S.floor.number };
  } return out;
}
const mid = (l) => { const v = l.filter((x) => x != null).sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
const row = (name, all, k) => { const g = all.map((o) => o[k]).filter(Boolean); if (!g.length) return `  ${name.padEnd(17)} never`; const m = (f) => mid(g.map((x) => x[f])), n = (f, w) => String(m(f)).padStart(w); return `  ${name.padEnd(17)} level ${n('level', 2)} (${n('line', 4)})  strength ${n('strong', 4)}  gear ${n('gear', 3)}  gold ${n('gold', 6)}  followers ${n('follow', 7)}  viewers ${n('best', 6)}  boxes ${n('boxes', 3)}  wins ${n('won', 4)}${g[0].day ? `  on real day ${m('day')}, day ${m('fday')} of the floor, ${m('asks')} requests done` : `  on Floor ${m('floor')}`}${g.length < all.length ? `  (${g.length} of ${all.length} got there)` : ''}`; };
/* the Loot Boxes of a floor, by tier */
if (BOXES) {
  for (const [who, minutes] of [['ten minutes a day', 10], ['two hours a day', 120]]) for (const stay of [true, false]) {
    const all = []; for (let i = 0; i < PLAYS; i++) { tally = {}; await life({ minutes, stay, days: 20, upTo: [] }); all.push(tally); } console.log(`\n${who}, 20 days, ${stay ? 'stays to the last day' : 'leaves as soon as possible'} (average of ${PLAYS})`);
    for (const n of [1, 2, 3]) { const keys = [...new Set(all.flatMap(Object.keys))].filter((k) => k.startsWith(n + '|')); for (const k of keys.sort((a, b) => (a.endsWith('all') ? -1 : b.endsWith('all') ? 1 : a > b ? 1 : -1))) { const m = TIERS.map((t) => all.reduce((a, x) => a + (x[k]?.[t] || 0), 0) / PLAYS), sum = m.reduce((a, b) => a + b, 0); console.log(`  ${(k.endsWith('all') ? 'FLOOR ' + n : '  ' + k.split('|')[1]).padEnd(16)} ${sum.toFixed(1).padStart(6)} boxes   ${TIERS.map((t, i) => m[i] ? `${t} ${m[i].toFixed(1)} (${Math.round(m[i] / sum * 100)}%)` : '').filter(Boolean).join('  ')}`); } }
  } process.exit(0);
}
/* the first days, hour by hour: every source, and how much of it is any use. With two friends who send a present a day and vote on Fan Boxes */
if (process.argv.includes('loot')) {
  const FAN = await C('fan-box'), GIFTS = (await C2('social')).SOCIAL.gifts, wsum = GIFTS.prizes.reduce((a, p) => a + p.weight, 0), FRIENDS = 2;
  for (const minutes of [30, 120]) {
    const sum = {}, from = {}; for (let i = 0; i < PLAYS; i++) {
      tally = {}; loot = { opened: 0, gear: 0, snack: 0, up: 0, spare: 0, good: 0 }; const n = {}, off = EV.on('*', (f, name) => { n[name] = (n[name] || 0) + 1; }); let fan = 0; const every = (name) => Math.floor((n[name] || 0) / (FAN.earn[name] || Infinity));
      await life({ minutes, stay: true, days: 3, upTo: [] }); fan = Math.min(3 * Math.max(1, minutes / 60), every('boss.beaten') + every('level.up') + every('floor.cleared')); off?.();
      for (const [k, v] of Object.entries(loot)) sum[k] = (sum[k] || 0) + v / PLAYS; for (const [k, t] of Object.entries(tally)) if (!k.endsWith('all')) { const w = k.split('|')[1]; from[w] = (from[w] || 0) + Object.values(t).reduce((a, b) => a + b, 0) / PLAYS; } from['fan (2 friends)'] = (from['fan (2 friends)'] || 0) + fan / PLAYS; from['daily gift (2 friends)'] = (from['daily gift (2 friends)'] || 0) + 3 * FRIENDS * GIFTS.prizes.filter((p) => p.reward.box).reduce((a, p) => a + p.weight, 0) / wsum / PLAYS; sum.won = (sum.won || 0) + S.stats.won / PLAYS; sum.lost = (sum.lost || 0) + S.stats.lost / PLAYS; sum.level = (sum.level || 0) + S.hero.level / PLAYS;
    } tally = loot = null; const hours = 3 * minutes / 60, all = Object.values(from).reduce((a, b) => a + b, 0), r = (v, d = 1) => (v || 0).toFixed(d);
    console.log(`\nFloor 1, the first 3 days, ${minutes} minutes a day (average of ${PLAYS}): level ${r(sum.level)}, ${r(sum.won, 0)} fights won, ${r(sum.lost)} lost`); console.log(`  boxes ${r(all)}, ${r(all / hours)} an hour, one for every ${r(sum.won / all)} fights: ` + Object.entries(from).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${r(v)}`).join(' · '));
    console.log(`  opened ${r(sum.opened)}: ${r(sum.gear)} pieces of gear (${TIERS.filter((t) => sum[t]).map((t) => `${t} ${r(sum[t])}`).join(', ')}) and ${r(sum.snack)} snacks. Better than what you wear: ${r(sum.up)} pieces, in ${Math.round(sum.good / sum.opened * 100)}% of boxes. Spare: ${r(sum.spare)}. Enchanted: ${r(sum.magic || 0)}, one of a kind: ${r(sum.unique || 0)}`);
  } process.exit(0);
}
const WHO = [['ten minutes a day', 10], ['two hours a day', 120]], HOW = [['leaves as soon as possible', { stay: false }], ['stays to the last day', { stay: true }], ['stays, and sleeps to skip ahead', { stay: true, sleeps: true }]];
for (const [who, minutes] of WHO) { console.log(`\n${who}`); for (const [how, o] of HOW) { if (o.sleeps && minutes < 60) continue; const all = []; for (let i = 0; i < PLAYS; i++) all.push(await life({ minutes, ...o, days: 16, upTo: [7, 16] })); console.log(' ' + how); for (const [n, k] of [['leaving Floor 1', 'leave1'], ['after 7 days', 'd7'], ['leaving Floor 2', 'leave2'], ['after 16 days', 'd16']]) console.log(row(n, all, k)); const over = all.reduce((a, x) => a + x.over, 0), fell = all.reduce((a, x) => a + (x.fell || 0), 0); if (over || fell) console.log(`  time ran out with the stairs shut ${over} times, with them open ${fell} times, in ${PLAYS} plays`); const L = {}; for (const x of all) for (const [d, [n, l, h]] of Object.entries(x.lost)) { const q = (L[d] ||= [0, 0, 0]); q[0] += n; q[1] += l; q[2] += h; } console.log('  health lost in a fight, by day: ' + Object.entries(L).sort(([a], [b]) => (a > b ? 1 : -1)).map(([d, [n, l, h]]) => `${d.replace('f', 'F').replace(/d(\d)/, (x, n) => (n > 0 ? ' day ' + n : ''))} ${Math.round(h / n * 100)}%${l / n > .02 ? ` (loses ${Math.round(l / n * 100)}%)` : ''}`).join(' · ')); } }
process.exit(0);
