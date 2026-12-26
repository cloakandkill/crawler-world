/* FLOOR 2: The Deep Maze.                     guide: docs/ADD-A-FLOOR.md
   Dark streets, tight corridors, and a mini-boss that walks them. The pet slot comes later. */
export default {
  id: 'deep_maze', number: 2, name: 'The Deep Maze', short: 'Floor 2',
  look: 'deep_maze',
  intro: ['Floor Two. The Deep Maze. It’s darker, it’s tighter, and everything in it has had longer to think.', 'Something on this floor does laps. If you hear squeaking, that’s it. If the squeaking stops, that’s worse.'],
  levels: [4, 12],
  timerDays: 8,
  monsters: {                           // from the books: docs/CREATURES.md
    brindle_grub: 5, cow_tailed_grub: 5, brindled_vespa: 5, mind_horror: 4, danger_dingo: 5, kobold: 6, clurichaun: 4, laminak: 4, bugaboo: 4,
    sat_nag: 4, cone_crab: 4, coat_stalker: 1, lampjaw: 1,   // ours
  },
  spawns: { max: 8, everySeconds: 5, ring: [22, 120], leaveAfterMetres: 250, dareChance: .12, dareGap: [3, 5] },
  fights: { speed: 1.05, fakes: 1.2 },  // a little faster and a little sneakier than Floor 1
  rules: [
    { use: 'maze', corridorExtraMetres: 2.5, wallHurts: 0 },
    { use: 'bosses', everyMetres: 380, list: ['the_upline'], backAfterHours: 20 },   // on her own street corners
    { use: 'roamers', list: ['gerbil_wheel'], ring: [90, 230], speed: 7, sees: 75, waits: 45, backAfterMinutes: 25 },   // walks the streets, and comes over when it sees you
    { use: 'bosses', everyMetres: 2600, list: ['rage_elemental'], backAfterHours: 200 },   // level 93. There so you learn to walk away
    { use: 'roamers', fromDay: 7, list: ['removal_bear'], ring: [90, 220], speed: 5, sees: 75, waits: 60, backAfterMinutes: 25 },   // only out in the last days (docs/DAYS.md)
  ],
  boss: 'dead_end',                     // sits on every Stairwell here
  stairwells: {
    everyMetres: 620,                   // about how far apart they are
    firstMetres: 600,                   // none closer than this to your first Safe Room, so you have to go and look. 0 = anywhere
    foundMetres: 40,                    // you've found one when you're this close
    openBesideAfterMetres: 900,         // none anywhere nearby? one opens beside you after this much walking
  },
  safeRooms: { everyMetres: 330 },
  goals: [
    { text: 'Find Norman in the Safe Room', done: 'guide.met', point: 'safeRoom', inside: 'guide' },
    { text: 'Reach level 11', done: 'level.up', if: { level: '>=11' }, point: 'monster' },
    { text: 'Beat The Dead End', done: 'boss.beaten', if: { monster: 'dead_end' }, point: 'stairwell' },
    { text: 'Take the Stairwell', done: 'floor.cleared', point: 'stairwell' },
  ],
  next: 'over_city',
};
