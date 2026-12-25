/* =====================================================================
   MONSTERS                                    guide: docs/ADD-A-MONSTER.md
   One entry per monster. `model` is a file in models/monsters (made by
   tools/models/make_models.py) and `colours` paints it, so a new colour
   needs no new model.

   health, power, armour are for level 1; each level adds `growth`.
   moves: what it does on its turn. `weight` is how often, `hurts` how hard
   (1 = its power), `windUp` the seconds you get to read it, `hits` how many
   strikes, each with its own dodge. `tell` shows on screen while it winds up.
   dodge (optional): `speed` 1.2 = swings a fifth faster, `window` .8 = dodges
   must be more exact, `fake` = how often the ring stops short to fool you
   (0 to 1), `gap` = seconds between the strikes of one attack. A single move
   can have its own `fake` and `gap`. What everyone starts from:
   content/settings.js, fights.dodge
   ===================================================================== */
export default {
  grout_rat: {
    name: 'Grout Rat', title: 'Bathroom refugee', model: 'grout_rat',
    colours: { body_c: '#988db4', belly: '#e6deee', accent: '#ff93b2', extra: '#5fd0c8', eye: '#ffd24a' }, glow: '#5fd0c8',
    health: 28, power: 8, armour: 1, growth: .24, xp: 14,
    about: 'It ate the bathroom. Some of the bathroom stuck.',
    moves: [
      { name: 'Nibble', weight: 3, hurts: 1, windUp: .95, tell: 'It shows you both teeth' },
      { name: 'Tile Toss', weight: 1, hurts: 1.5, windUp: 1.3, tell: 'It peels a tile off its back' },
    ],
  },
  lampjaw: {
    name: 'Lampjaw', title: 'Kerbside angler', model: 'lampjaw',
    colours: { body_c: '#2b8794', belly: '#c4efd8', accent: '#ff9d3c', extra: '#ffe27a', eye: '#fff1a8' }, glow: '#ffd76a',
    health: 38, power: 10, armour: 1, growth: .24, xp: 20,
    about: 'You walked towards the light. That was the whole trick.',
    moves: [
      { name: 'Snap', weight: 3, hurts: 1.05, windUp: .8, tell: 'The jaw creaks open' },
      { name: 'High Beam', weight: 1, hurts: .75, hits: 2, windUp: 1.2, tell: 'The lamp gets very bright' },
    ],
  },
  mortarback: {
    name: 'Mortarback', title: 'Detached property', model: 'mortarback',
    colours: { body_c: '#93b566', belly: '#ebe7b8', accent: '#c85a3c', extra: '#eadcc4', eye: '#3a2a1a' }, glow: '#ff9a5a',
    health: 50, power: 9, armour: 5, growth: .25, xp: 26,
    about: 'One careful owner. Off-street parking. Bites.',
    moves: [
      { name: 'Slow Charge', weight: 3, hurts: 1.25, windUp: 1.5, tell: 'It lowers its roof' },
      { name: 'Chimney Shot', weight: 1, hurts: 1.6, windUp: 1.75, tell: 'The chimney rumbles' },
    ],
  },
  penny_wisp: {
    name: 'Penny Wisp', title: 'Lost change', model: 'penny_wisp',
    colours: { body_c: '#e8854a', belly: '#ffdca4', accent: '#ffc24a', extra: '#7af0d8', eye: '#fff4c0' }, glow: '#ffb45a',
    health: 32, power: 11, armour: 0, growth: .24, xp: 22,
    about: 'Every coin ever dropped down a drain, and they all remember who.',
    moves: [
      { name: 'Coin Flick', weight: 2, hurts: .5, hits: 3, windUp: .7, tell: 'It counts to three' },
      { name: 'Small Change', weight: 2, hurts: 1.2, windUp: .75, tell: 'It jingles' },
    ],
  },
  coat_stalker: {
    dodge: { fake: .25 },
    name: 'Coat Stalker', title: 'Unclaimed property', model: 'coat_stalker',
    colours: { body_c: '#1a1420', belly: '#c9a46a', accent: '#c23f52', extra: '#e2c98a', eye: '#ff5a4a' }, glow: '#ff6a5a',
    health: 40, power: 12, armour: 2, growth: .25, xp: 32,
    about: 'It has been following you since the last coat rack.',
    moves: [
      { name: 'Hanger Swipe', weight: 3, hurts: 1.1, windUp: .8, tell: 'The hangers rattle' },
      { name: 'Try Me On', weight: 1, hurts: 1.75, windUp: 1.45, tell: 'It opens its front' },
    ],
  },
  /* ---------- bosses: boss: true, and what their box holds ---------- */
  rent_collector: {
    dodge: { fake: .2 },
    name: 'The Rent Collector', title: 'Landlord of the first Stairwell', model: 'rent_collector', boss: true, scale: 1.15,
    colours: { body_c: '#86a85c', belly: '#dfe2a8', accent: '#ffc23a', extra: '#b43a50', eye: '#ffcf3a' }, glow: '#ffc23a',
    health: 150, power: 16, armour: 5, growth: .12, xp: 160, level: 5,
    box: ['boss', 'gold'],
    about: 'He owns the stairs. He would like to discuss the stairs.',
    moves: [
      { name: 'Final Notice', weight: 3, hurts: 1, windUp: .95, tell: 'He raises the key' },
      { name: 'Itemised Bill', weight: 2, hurts: .5, hits: 3, windUp: .85, tell: 'He opens the case' },
      { name: 'Eviction', weight: 1, hurts: 1.9, windUp: 1.7, tell: 'He tips his hat. Slowly' },
    ],
    angry: { below: .5, power: 1.15, windUp: .85, line: 'He is adding interest.' },   // under half health
  },
};
