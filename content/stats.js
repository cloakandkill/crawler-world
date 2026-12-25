/* =====================================================================
   STATS, STAMINA AND MANA                         guide: docs/STATS.md
   The five stats, what one point of each does, and every number of
   stamina, rest and mana. Change a value, reload, done. Then run
   node tools/check.mjs: it plays test fights with different builds.

   start      what everybody begins with in each stat. 4 = "exactly average":
              at 4 a stat changes nothing, so all bonuses count from here
   perLevel   points to spend for each level after the first
   takeBack   where spent points can be taken back:
              'safeRoom' · 'anywhere' · 'never'
   ===================================================================== */
export default {
  start: 4,
  perLevel: 3,
  takeBack: 'safeRoom',

  /* ---------- the five. `gives`: what ONE point adds. The words for each are in `effects` below ---------- */
  stats: {
    strength:     { name: 'Strength', short: 'STR', icon: 'fist', colour: 'orange', about: 'Hitting things. Also lifting things, usually to hit things with.',
      gives: { swing: .02, armour: .02 } },
    constitution: { name: 'Constitution', short: 'CON', icon: 'heart', colour: 'green', about: 'How much of you there is, and how long it keeps going.',
      gives: { health: 3, stamina: 1.5, recovery: .03 } },
    dexterity:    { name: 'Dexterity', short: 'DEX', icon: 'dodge', colour: 'cyan', about: 'Being somewhere else when it lands.',
      gives: { dodge: .012, thrown: .015, crit: .003, quick: .008, quiet: .012 } },
    intelligence: { name: 'Intelligence', short: 'INT', icon: 'spark', colour: 'violet', about: 'Mana, mostly. It won’t help with crosswords.',
      gives: { mana: 1, spells: .014 } },
    charisma:     { name: 'Charisma', short: 'CHA', icon: 'star', colour: 'pink', about: 'The cameras love you. Some of the monsters do too.',
      gives: { viewers: .025, charm: .012, gifts: .006, prices: .02 } },
  },

  /* ---------- what those words mean ----------
     text   how it reads on the stats screen. {v} is the amount
     as     'percent' (.02 = 2%) or 'number'
     whole  true = counts every point, not only those above `start`
     most   it never goes past this, however many points you put in       */
  effects: {
    swing:    { text: '{v} damage when you swing, stab or punch', as: 'percent' },
    thrown:   { text: '{v} damage when you throw', as: 'percent' },
    armour:   { text: '{v} armor from what you wear', as: 'percent' },
    health:   { text: '{v} health', as: 'number' },
    stamina:  { text: '{v} stamina', as: 'number' },
    recovery: { text: '{v} faster healing between fights', as: 'percent' },
    dodge:    { text: '{v} more time to dodge', as: 'percent', most: .6 },
    crit:     { text: '{v} chance to hit twice as hard', as: 'percent', most: .3 },
    quick:    { text: '{v} quicker on your feet: chases and leaving fights', as: 'percent', most: .35 },
    quiet:    { text: '{v} harder to notice', as: 'percent', most: .4 },
    mana:     { text: '{v} mana', as: 'number', whole: true },
    spells:   { text: '{v} spell damage', as: 'percent', most: 1.5 },
    viewers:  { text: '{v} more viewers from anything exciting', as: 'percent' },
    charm:    { text: '{v} chance a monster likes you and misses its first turn', as: 'percent', most: .4 },
    gifts:    { text: '{v} chance of a fan’s Loot Box after a fight', as: 'percent', most: .25 },
    prices:   { text: '{v} better prices when you buy and sell', as: 'percent' },
  },
  /* which effect a weapon's `swing` (content/items.js) grows with */
  weapons: { punch: 'swing', overhead: 'swing', thrust: 'swing', throw: 'thrown' },

  /* ---------- stamina ----------
     Goes down when you walk by tapping and when you fight. Walking for real costs nothing.
     Resting in a Safe Room fills it; food with `stamina` (content/items.js) gives some back. Empty: no dodging, and weaker attacks. */
  stamina: {
    most: 100,                  // a full bar, before Constitution
    strike: 2,                  // each attack or spell
    dodge: 1.5,                 // each dodge you try. Standing still is free
    per100Metres: 2,            // walking by tapping
    tiredHits: .6,              // what your attacks are worth with an empty bar (.6 = 60%)
    warnAt: .25,                // "You're getting tired" at this share of the bar
  },
  /* ---------- resting in a Safe Room ----------
     Always fills stamina and mana. It also heals you completely, but only this often: */
  rest: { healEveryMinutes: 30, seconds: 2.6 },   // seconds: how long the sit-down takes

  /* ---------- mana, for the spells in content/spells.js ---------- */
  mana: { minutesToFull: 2, perTurn: 1 },         // comes back by itself while you walk around, and a little each turn of a fight
  spellPower: 1.5,             // a spell that `hurts: 1` hits for this times your power without a weapon
};
