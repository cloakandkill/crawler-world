/* FLOOR 3: The Over-City.                     guide: docs/ADD-A-FLOOR.md
   This is where everybody chooses a species and a class (content/species.js, content/classes.js),
   with Constance in the first Safe Room. Settlements are safe ground. Its Stairwells come with Floor 4:
   then `comingSoon` goes, and `boss` and `stairwells` come. */
export default {
  id: 'over_city', number: 3, name: 'The Over-City', short: 'Floor 3',
  look: 'over_city',
  intro: ['Floor Three. The Over-City. Somebody lived here once. Some of them still do, in bits.', 'You’ve been nobody for two floors. That stops today. There’s a pelican who’d like a word about your future.'],
  levels: [9, 19],
  monsters: {                           // from the books: docs/CREATURES.md
    street_urchin: 6, circus_lemur: 5, clown: 5, ruin_flocker: 4, brain_boiler: 4, ink_elemental: 4, shambling_berserker: 4, shadow_leak: 4, mold_lion: 4, krasue: 4,
    cone_crab: 1, sat_nag: 1,           // ours
  },
  spawns: { max: 8, everySeconds: 5, ring: [22, 130], leaveAfterMetres: 260, dareChance: .12, dareGap: [3, 6] },
  fights: { speed: 1.08, window: .96, fakes: 1.3 },
  rules: [
    { use: 'settlements', everyMetres: 900, radius: 42, guard: 'village_guard',   // the guard is level 75: he's there to be left alone
      names: ['Little Regret', 'Great Mistake', 'Lower Standards', 'Much Queuing', 'Last Resort', 'Upper Hand', 'Mildly Damp', 'Nether Mind', 'Long Story', 'Short Notice', 'Cold Comfort', 'Fair Enough'] },
    { use: 'roamers', list: ['big_wheels_beryl'], ring: [100, 250], speed: 9, sees: 80, waits: 45, backAfterMinutes: 40 },   // on skates
    { use: 'bosses', everyMetres: 2200, list: ['maestro_bindweed'], backAfterHours: 200 },   // level 85: for later, or never
  ],
  safeRooms: { everyMetres: 330 },
  goals: [
    { text: 'Find Constance in the Safe Room', done: 'guide.met', point: 'safeRoom', inside: 'guide' },
    { text: 'Choose your species', done: 'species.chosen', point: 'safeRoom', inside: 'guide' },
    { text: 'Choose your class', done: 'class.chosen', point: 'safeRoom', inside: 'guide' },
    { text: 'Find a settlement', done: 'settlement.entered', point: 'settlement' },
    { text: 'Reach level 16', done: 'level.up', if: { level: '>=16' }, point: 'monster' },
    { text: 'Beat Big Wheels Beryl', done: 'boss.beaten', if: { monster: 'big_wheels_beryl' } },
  ],
  comingSoon: 'That’s all of Floor 3 that’s built. The next Stairwell is on order. Stay and hunt, or go back up to Floor 1 any time: your species, your class and your gear come with you.',
  next: null,
};
