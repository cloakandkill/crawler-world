/* =====================================================================
   THE FOOD CHECK: part of  node tools/check.mjs    data: content/food.js
   1. mistakes: dishes and rooms that don't exist, missing pictures, lines
      or effects, stats nobody has heard of
   2. what every dish costs next to what it's worth (RULES.fairPrice)
   3. how much gold a fight pays at each level, how much health it takes,
      and what it costs to eat that back. Around half a fight's pay is right:
      cheaper and nobody needs to rest, dearer and nobody eats
   ===================================================================== */
export async function checkFood({ get, need, warn, pick, bout, FLOORS, MON, ROOMS }) {
  const { RULES: R, ITEMS: FOOD, EVERYWHERE, MENUS, PLAIN_LINES } = await get('content/food.js'), { SHAPES } = await get('js/view/food-art.js'), F = await get('js/systems/food.js'), GOLD = (await get('content/gold.js')).default, ST = await get('js/core/stats.js'), { S } = await get('js/core/save.js'), SNACKS = (await get('content/items.js')).default.snacks;
  const ids = Object.keys(FOOD), STATS = ['strength', 'constitution', 'dexterity', 'intelligence', 'charisma'], colour = /^#[0-9a-f]{6}$/i, KINDS = Object.keys(PLAIN_LINES);

  /* 1. mistakes */
  for (const [id, own] of Object.entries(FOOD)) {
    const w = `Food ${id}`, d = SNACKS[id]; if (!d) { warn.push(`${w} has no name, and content/items.js doesn't know it either, so nobody can buy it`); continue; }
    need(d.name && d.about, `${w}: needs a name and an about line`); need(['food', 'drink'].includes(d.kind), `${w}: kind should be 'food' or 'drink'`); need(d.price > 0, `${w}: price should be a number above 0`); need(d.heals > 0 || d.stamina > 0 || d.mana > 0 || d.boost, `${w} does nothing: give it heals, stamina, mana or a boost`);
    for (const k of ['heals', 'stamina', 'mana']) need(!d[k] || (d[k] > 0 && d[k] <= 1), `${w}: ${k} should be between 0 and 1 (.3 = 30%)`); if ((own.about || '').length > 90) warn.push(`${w}: the about line is ${own.about.length} letters; over 90 doesn't fit well`); if (d.name.length > 26) warn.push(`${w}: "${d.name}" is a long name for a phone`);
    if (d.boost) { need(d.boost.minutes > 0, `${w}: boost needs minutes`); need(Object.keys(d.boost.stats || {}).length, `${w}: boost needs stats`); for (const s of Object.keys(d.boost.stats || {})) pick(s, STATS, w, 'stat'); }
    pick(own.look?.draw, Object.keys(SHAPES), w, 'shape to draw'); for (const k of ['main', 'second', 'third']) need(!own.look?.[k] || colour.test(own.look[k]), `${w}: look.${k} should be a colour like '#ffb02a'`);
  }
  for (const id of EVERYWHERE) pick(id, ids, 'food.js, EVERYWHERE', 'food');
  for (const [room, m] of Object.entries(MENUS)) {
    const w = `Menu ${room}`; pick(room, Object.keys(ROOMS), 'food.js, MENUS', 'Safe Room'); for (const id of [...m.sells, ...m.specials]) pick(id, ids, w, 'food'); for (const id of m.specials) need(!m.sells.includes(id) && !EVERYWHERE.includes(id), `${w}: ${id} is a special and also always sold. Pick one`); need(m.specials.length, `${w}: needs at least one special`); if (m.specials.length < 3) warn.push(`${w}: fewer than three specials, so they come round quickly`);
    for (const k of KINDS) need(m.lines?.[k]?.length, `${w}: no lines for "${k}"`); for (const l of Object.values(m.lines || {}).flat()) if (l.length > 95) warn.push(`${w}: "${l.slice(0, 30)}…" is ${l.length} letters; over 95 pushes the menu down`); for (const p of m.counter || []) need(p.length === 3 && ROOMS[room] && Math.abs(p[0]) < ROOMS[room].size[0] / 2 && Math.abs(p[2]) < ROOMS[room].size[1] / 2, `${w}: counter [${p}] is outside the walls. It is [left-right, height, back-front]`);
  }
  for (const id of ids) if (FOOD[id].name && !EVERYWHERE.includes(id) && !Object.values(MENUS).some((m) => [...m.sells, ...m.specials].includes(id))) warn.push(`Food ${id} is on no menu`); for (const r of Object.keys(ROOMS)) if (!MENUS[r]) warn.push(`Safe Room ${r} has no menu in content/food.js, so it only sells the staples`);

  /* 2. price against worth */
  const fair = (d) => { const P = R.fairPrice; return ((d.heals || 0) * P.heals + (d.stamina || 0) * P.stamina + (d.mana || 0) * P.mana + (d.boost ? Object.values(d.boost.stats).reduce((a, n) => a + n, 0) * d.boost.minutes * P.pointMinute : 0)) * (d.hereOnly ? 1 : P.takeAway); }, dear = [];
  for (const id of ids) { const d = SNACKS[id]; if (!d) continue; const f = fair(d), k = d.price / f; if (k > 1.3 || k < .7) dear.push(`${d.name} costs ${d.price}, worth about ${Math.round(f)}`); }
  console.log(`\nFood and drink: ${ids.length} dishes, ${Object.keys(MENUS).length} menus.${dear.length ? '' : ' Every price is within 30% of what the dish is worth.'}`); for (const l of dear) warn.push('Price: ' + l);

  /* 3. fights and meals */
  const all = [...EVERYWHERE, ...Object.values(MENUS).flatMap((m) => m.sells)], per = (list) => Math.min(...list.filter((id) => SNACKS[id]?.heals >= .2 && !SNACKS[id].stamina).map((id) => SNACKS[id].price / SNACKS[id].heals)), here = per(all), away = per(all.filter((id) => !SNACKS[id]?.hereOnly)), pay = GOLD.earn['fight.won'], mid = Array.isArray(pay.gold) ? (pay.gold[0] + pay.gold[1]) / 2 : pay.gold;
  for (const [number, levels] of [[1, [1, 2, 3, 5, 7]], [2, [5, 7, 9, 11]], [3, [9, 12, 15]]]) {
    const f = FLOORS.find((x) => x.number === number), up = 1 + R.perFloor * (number - 1); if (!f?.monsters) continue; console.log(`  Floor ${number}      a fight pays   fights a level   gold a level   a fight takes          to eat the health back: at the counter / take-away`);
    for (const l of levels) {
      const who = Object.entries(f.monsters).filter(([m]) => !MON[m].levels || (MON[m].levels[0] <= l && MON[m].levels[1] >= l)); if (!who.length) continue; let sum = 0, xp = 0, lost = 0, tired = 0; S.hero.level = l; for (const [m, n] of who) { S.hero.level = l; xp += ST.monsterAt(m, l).xp * n; const r = await bout(m, l, l, l - 1, f, 'spread evenly', 80); lost += (100 - r.left) / 100 * n; tired += r.used / 100 * n; sum += n; }
      S.hero.level = l; const fights = ST.xpNeeded(l) / (xp / sum), earns = mid + (pay.perLevel || 0) * l, hurt = lost / sum, a = hurt * here * up, b = hurt * away * up;
      console.log(`    level ${String(l).padEnd(7)}${earns.toFixed(0).padStart(6)} gold${fights.toFixed(1).padStart(14)}${(fights * earns + (GOLD.earn['level.up']?.gold || 0)).toFixed(0).padStart(16)}${(Math.round(hurt * 100) + '% health, ' + Math.round(tired / sum * 100) + '% stamina').padStart(27)}   ${a.toFixed(0).padStart(3)} gold (${Math.round(a / earns * 100)}% of the pay) / ${b.toFixed(0)} gold (${Math.round(b / earns * 100)}%)`);
      need(b / earns < 1, `Food is too dear on Floor ${number}: at level ${l}, eating back what a fight costs takes more gold than the fight pays`); if (a / earns < .2) warn.push(`Food is very cheap on Floor ${number} at level ${l}: resting hardly matters`);
    }
  }
}
