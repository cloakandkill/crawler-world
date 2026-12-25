/* FLOOR 2: The Deep Maze. For now only its look, to prove the switch works.
   Monsters, roaming mini-bosses and the pet slot come with the next milestone. */
export default {
  id: 'deep_maze', number: 2, name: 'The Deep Maze', short: 'Floor 2',
  look: 'deep_maze',
  intro: ['Floor Two. The Deep Maze. It’s darker, it’s tighter, and it isn’t finished.', 'The builders are on a break. You’re early. That has never happened before.'],
  rules: [
    { use: 'maze', corridorExtraMetres: 2.5, wallHurts: 0 },
  ],
  safeRooms: { everyMetres: 330 },
  comingSoon: 'You’ve reached the edge of the map so far. Floor 2’s monsters are still in make-up. You can go back up and hunt for better loot until they’re ready.',
  next: null,
};
