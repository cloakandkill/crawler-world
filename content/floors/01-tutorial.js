/* FLOOR 1: The Tutorial.                      guide: docs/ADD-A-FLOOR.md */
export default {
  id: 'tutorial', number: 1, name: 'The Tutorial', short: 'Floor 1',
  look: 'stone_labyrinth',              // colours, sky, light, fog (content/looks.js)
  intro: ['Floor One. We call it The Tutorial, because “The Culling” tested badly.', 'Your streets are the corridors. Everything else is wall. Find the Stairwell before your days run out.'],
  levels: [1, 8],                       // monster levels here. A kind with its own `levels` in content/monsters.js only turns up at those
  timerDays: 7,                         // days you play, not calendar days
  monsters: {                           // bigger = more often
    grout_rat: 6, lampjaw: 4, penny_wisp: 3, mortarback: 3, coat_stalker: 2, feral_trolley: 4,          // ours
    goblin: 7, scatterer: 5, green_slime: 4, scat_thug: 5, bad_llama: 5, goblin_engineer: 4,            // from the books: docs/CREATURES.md
    goblin_bomb_bard: 4, rot_sticker: 4, chilly_goat: 4, brood_guardian: 4, troglodyte_basher: 4,
    troglodyte_virtuoso: 3, tuskling_knight: 4, tuskling_courtesan: 4, goblin_shamanka: 4,
  },
  spawns: { max: 7, everySeconds: 6, ring: [22, 130], leaveAfterMetres: 260, dareChance: .1, dareGap: [3, 4] },   // dare: now and then one that is far too strong for you
  boss: 'rent_collector',               // stands at every Stairwell on this floor
  rules: [
    { use: 'maze', corridorExtraMetres: 4, wallHurts: 3, wallEverySeconds: 25 },
    { use: 'bosses', everyMetres: 420, list: ['fly_tipper', 'gaffer_sprocket', 'personal_trainer'], backAfterHours: 20 },   // on their own street corners
    { use: 'bosses', everyMetres: 1400, list: ['boar_ball'], backAfterHours: 44 },   // rare and huge. Beating it opens the Stairwells too
    { use: 'roamers', fromDay: 6, list: ['last_orders'], ring: [90, 220], speed: 5, sees: 75, waits: 60, backAfterMinutes: 25 },   // only out in the last days (docs/DAYS.md)
  ],
  stairwells: {
    everyMetres: 620,                   // about how far apart they are
    firstMetres: 600,                   // none closer than this to your first Safe Room, so you have to go and look. 0 = anywhere
    foundMetres: 40,                    // you've found one when you're this close
    openBesideAfterMetres: 900,         // none anywhere nearby? one opens beside you after this much walking
  },
  safeRooms: { everyMetres: 330 },
  goals: [                              // the to-do line at the top, in order. `done` is an event
    { text: 'Meet your guide in the Safe Room', done: 'guide.met', point: 'safeRoom', inside: 'guide' },
    { text: 'Beat a monster', done: 'fight.won', point: 'monster' },
    { text: 'Open your Loot Box in a Safe Room', done: 'loot.opened', point: 'safeRoom', inside: 'boxes' },
    { text: 'Reach level 5', done: 'level.up', if: { level: '>=5' }, point: 'monster' },
    { text: 'Beat The Rent Collector', done: 'boss.beaten', if: { monster: 'rent_collector' }, point: 'stairwell' },
    { text: 'Take the Stairwell', done: 'floor.cleared', point: 'stairwell' },
  ],
  unlocks: [],
  next: 'deep_maze',
};
