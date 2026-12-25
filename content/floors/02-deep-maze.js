/* FLOOR 2: The Deep Maze.                     guide: docs/ADD-A-FLOOR.md
   Its monsters and street-corner bosses are in, so it's open for hunting. Its Stairwells, the
   guard on them and the pet slot come with the next milestone: then `comingSoon` goes and
   `boss` and `stairwells` come. */
export default {
  id: 'deep_maze', number: 2, name: 'The Deep Maze', short: 'Floor 2',
  look: 'deep_maze',
  intro: ['Floor Two. The Deep Maze. It’s darker, it’s tighter, and everything in it has had longer to think.', 'The way down isn’t finished. The things that live here are.'],
  levels: [4, 11],
  monsters: {                           // from the books: docs/CREATURES.md
    brindle_grub: 5, cow_tailed_grub: 5, brindled_vespa: 5, mind_horror: 4, danger_dingo: 5, kobold: 6, clurichaun: 4, laminak: 4, bugaboo: 4,
    sat_nag: 4, cone_crab: 4, coat_stalker: 1, lampjaw: 1,   // ours
  },
  spawns: { max: 8, everySeconds: 5, ring: [22, 120], leaveAfterMetres: 250, dareChance: .12, dareGap: [3, 5] },
  fights: { speed: 1.05, fakes: 1.2 },  // a little faster and a little sneakier than Floor 1
  rules: [
    { use: 'maze', corridorExtraMetres: 2.5, wallHurts: 0 },
    { use: 'bosses', everyMetres: 380, list: ['the_upline', 'gerbil_wheel'], backAfterHours: 20 },
    { use: 'bosses', everyMetres: 2600, list: ['rage_elemental'], backAfterHours: 200 },   // level 93. There so you learn to walk away
  ],
  safeRooms: { everyMetres: 330 },
  comingSoon: 'Floor 2 is open for hunting: new monsters, new bosses on the corners, better loot. The Stairwell down isn’t built yet. Go back up to Floor 1 any time.',
  goals: [
    { text: 'Beat The Upline', done: 'boss.beaten', if: { monster: 'the_upline' } },
    { text: 'Beat Biscuit the Frenzied Gerbil', done: 'boss.beaten', if: { monster: 'gerbil_wheel' } },
  ],
  next: 'over_city',
};
