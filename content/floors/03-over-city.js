/* FLOOR 3: The Over-City.                     guide: docs/ADD-A-FLOOR.md
   Its monsters, bosses and look are ready. Nobody can get here yet: Floor 2 has no Stairwells.
   Still to come: choosing a species and a class on arrival (content/species.js, content/classes.js),
   the safe settlements, and the guard on the Stairwells. */
export default {
  id: 'over_city', number: 3, name: 'The Over-City', short: 'Floor 3',
  look: 'over_city',
  intro: ['Floor Three. The Over-City. Somebody lived here once. Some of them still do, in bits.', 'Keep to the lit streets. Then keep off the lit streets. You’ll know when.'],
  levels: [8, 18],
  monsters: {                           // from the books: docs/CREATURES.md
    street_urchin: 6, circus_lemur: 5, clown: 5, ruin_flocker: 4, brain_boiler: 4, ink_elemental: 4, shambling_berserker: 4, shadow_leak: 4, mold_lion: 4, krasue: 4,
    cone_crab: 1, sat_nag: 1,           // ours
  },
  spawns: { max: 8, everySeconds: 5, ring: [22, 130], leaveAfterMetres: 260, dareChance: .12, dareGap: [3, 6] },
  fights: { speed: 1.08, window: .96, fakes: 1.3 },
  rules: [
    { use: 'bosses', everyMetres: 420, list: ['big_wheels_beryl'], backAfterHours: 20 },
    { use: 'bosses', everyMetres: 2200, list: ['maestro_bindweed', 'village_guard'], backAfterHours: 200 },   // levels 85 and 75: for later, or never
  ],
  safeRooms: { everyMetres: 300 },
  comingSoon: 'You’re not supposed to be here yet. I’m delighted. Go back up before somebody notices.',
  next: null,
};
