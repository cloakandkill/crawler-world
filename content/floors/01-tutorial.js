/* FLOOR 1: The Tutorial.                      guide: docs/ADD-A-FLOOR.md */
export default {
  id: 'tutorial', number: 1, name: 'The Tutorial', short: 'Floor 1',
  look: 'stone_labyrinth',              // colours, sky, light, fog (content/looks.js)
  intro: ['Floor One. We call it The Tutorial, because “The Culling” tested badly.', 'Your streets are the corridors. Everything else is wall. Find the Stairwell before your days run out.'],
  levels: [1, 6],                       // monster levels here
  timerDays: 7,                         // days you play, not calendar days
  monsters: { grout_rat: 6, lampjaw: 4, penny_wisp: 3, mortarback: 3, coat_stalker: 2 },   // bigger = more often
  spawns: { max: 7, everySeconds: 6, ring: [22, 130], leaveAfterMetres: 260, dareChance: .1, dareGap: [3, 4] },   // dare: now and then one that is far too strong for you
  boss: 'rent_collector',               // stands at every Stairwell on this floor
  rules: [
    { use: 'maze', corridorExtraMetres: 4, wallHurts: 3, wallEverySeconds: 25 },
  ],
  stairwells: { everyMetres: 620, hintAlways: true, openBesideAfterMetres: 900 },   // none nearby? one opens beside you after this much walking
  safeRooms: { everyMetres: 330 },
  goals: [                              // the to-do line at the top, in order. `done` is an event
    { text: 'Meet your guide in the Safe Room', done: 'guide.met', point: 'safeRoom', inside: 'guide' },
    { text: 'Beat a monster', done: 'fight.won', point: 'monster' },
    { text: 'Open your Loot Box in a Safe Room', done: 'loot.opened', point: 'safeRoom', inside: 'boxes' },
    { text: 'Reach level 3', done: 'level.up', if: { level: '>=3' }, point: 'monster' },
    { text: 'Beat The Rent Collector', done: 'boss.beaten', point: 'stairwell' },
    { text: 'Take the Stairwell', done: 'floor.cleared', point: 'stairwell' },
  ],
  unlocks: [],
  next: 'deep_maze',
};
