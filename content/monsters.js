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
   levels: [2, 4] = it only turns up at these levels (no line: the floor's own)
   tier: how big a boss it is: 'neighbourhood', 'borough' or 'city'

   Which kinds come from the Dungeon Crawler Carl books, on which floor and at
   which level, and which are our own: docs/CREATURES.md
   ===================================================================== */
export default {
  grout_rat: {
    name: 'Grout Rat', title: 'Bathroom refugee', model: 'grout_rat',
    colours: { body_c: '#988db4', belly: '#e6deee', accent: '#ff93b2', extra: '#5fd0c8', eye: '#ffd24a' }, glow: '#5fd0c8',
    health: 28, power: 8, armour: 1, growth: .24, xp: 16,
    about: 'It ate the bathroom. Some of the bathroom stuck.',
    moves: [
      { name: 'Nibble', weight: 3, hurts: 1, windUp: .95, tell: 'It shows you both teeth' },
      { name: 'Tile Toss', weight: 1, hurts: 1.5, windUp: 1.3, tell: 'It peels a tile off its back' },
    ],
  },
  lampjaw: {
    name: 'Lampjaw', title: 'Kerbside angler', model: 'lampjaw',
    colours: { body_c: '#2b8794', belly: '#c4efd8', accent: '#ff9d3c', extra: '#ffe27a', eye: '#fff1a8' }, glow: '#ffd76a',
    health: 38, power: 10, armour: 1, growth: .24, xp: 23,
    about: 'You walked towards the light. That was the whole trick.',
    moves: [
      { name: 'Snap', weight: 3, hurts: 1.05, windUp: .8, tell: 'The jaw creaks open' },
      { name: 'High Beam', weight: 1, hurts: .75, hits: 2, windUp: 1.2, tell: 'The lamp gets very bright' },
    ],
  },
  mortarback: {
    name: 'Mortarback', title: 'Detached property', model: 'mortarback',
    colours: { body_c: '#93b566', belly: '#ebe7b8', accent: '#c85a3c', extra: '#eadcc4', eye: '#3a2a1a' }, glow: '#ff9a5a',
    health: 50, power: 9, armour: 5, growth: .25, xp: 30,
    about: 'One careful owner. Off-street parking. Bites.',
    moves: [
      { name: 'Slow Charge', weight: 3, hurts: 1.25, windUp: 1.5, tell: 'It lowers its roof' },
      { name: 'Chimney Shot', weight: 1, hurts: 1.6, windUp: 1.75, tell: 'The chimney rumbles' },
    ],
  },
  penny_wisp: {
    name: 'Penny Wisp', title: 'Lost change', model: 'penny_wisp',
    colours: { body_c: '#e8854a', belly: '#ffdca4', accent: '#ffc24a', extra: '#7af0d8', eye: '#fff4c0' }, glow: '#ffb45a',
    health: 32, power: 11, armour: 0, growth: .24, xp: 25,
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
    health: 40, power: 12, armour: 2, growth: .25, xp: 37,
    about: 'It has been following you since the last coat rack.',
    moves: [
      { name: 'Hanger Swipe', weight: 3, hurts: 1.1, windUp: .8, tell: 'The hangers rattle' },
      { name: 'Try Me On', weight: 1, hurts: 1.75, windUp: 1.45, tell: 'It opens its front' },
    ],
  },
  /* ---------- FLOOR 1, kinds from the books: how they look and what they say is ours ---------- */
  goblin: {
    name: 'Goblin', title: 'Site safety', model: 'goblin', levels: [2, 4], scale: 1.12,
    colours: { body_c: '#35aab8', belly: '#a8e0d8', accent: '#ff7a1a', extra: '#e8ff3a', eye: '#ffd24a' }, glow: '#ffb02a',
    health: 42, power: 13, armour: 1, growth: .24, xp: 26,
    about: 'Wears a hard hat. Is the reason you need one.',
    moves: [
      { name: 'Fruit Salad', weight: 3, hurts: 1.05, windUp: .9, tell: 'The pineapple goes up' },
      { name: 'Two for a Pound', weight: 1, hurts: .6, hits: 2, windUp: .9, gap: .5, tell: 'It spits on both hands' },
    ],
  },
  goblin_engineer: {
    dodge: { fake: .25 },
    name: 'Goblin Engineer', title: 'Not certified', model: 'goblin_engineer', levels: [3, 5],
    colours: { body_c: '#4a92d0', belly: '#a8d0f0', accent: '#e0503a', extra: '#7ad8e8', eye: '#8a3ad8' }, glow: '#7ad8e8',
    health: 50, power: 13, armour: 3, growth: .24, xp: 34,
    about: 'It built the boiler itself. It would like that noted at the inquest.',
    moves: [
      { name: 'Percussive Maintenance', weight: 3, hurts: 1.1, windUp: .95, tell: 'It picks a spot to fix' },
      { name: 'Let Off Steam', weight: 1, hurts: 1.7, windUp: 1.5, fake: .6, tell: 'The gauge goes past red' },
    ],
  },
  goblin_bomb_bard: {
    dodge: { gap: .4 },
    name: 'Goblin Bomb Bard', title: 'Third on the bill', model: 'goblin_bomb_bard', levels: [3, 6],
    colours: { body_c: '#5fbf8a', belly: '#c0f0d0', accent: '#d83a7a', extra: '#3ac8b8', eye: '#ffb02a' }, glow: '#ff5a9a',
    health: 43, power: 14.5, armour: 0, growth: .24, xp: 36,
    about: 'Knows three chords. The fourth one is the bomb.',
    moves: [
      { name: 'Power Chord', weight: 3, hurts: .5, hits: 3, windUp: .85, tell: 'It counts itself in' },
      { name: 'Encore', weight: 1, hurts: 1.8, windUp: 1.55, fake: .7, tell: 'The lute is fizzing' },
    ],
  },
  goblin_shamanka: {
    dodge: { fake: .35, window: .9 },
    name: 'Goblin Shamanka', title: 'Mood lighting', model: 'goblin_shamanka', levels: [6, 8],
    colours: { body_c: '#8a78d8', belly: '#c8c0f0', accent: '#ff5a2a', extra: '#9af03a', eye: '#c8ff5a' }, glow: '#9af03a',
    health: 62, power: 17.5, armour: 1, growth: .23, xp: 60,
    about: 'Speaks to the spirits. Mostly to complain about the seating.',
    moves: [
      { name: 'Anguish', weight: 3, hurts: 1.15, windUp: .85, tell: 'The candles lean your way' },
      { name: 'Lights Out', weight: 2, hurts: .6, hits: 3, windUp: .95, gap: .62, tell: 'She reaches for the switch' },
      { name: 'Bad Reading', weight: 1, hurts: 1.9, windUp: 1.5, fake: .8, tell: 'She sees your future. She winces' },
    ],
  },
  scatterer: {
    dodge: { speed: 1.1, gap: .36 },
    name: 'Scatterer', title: 'Under the fridge', model: 'scatterer', levels: [2, 3], scale: 1.15,
    colours: { body_c: '#8a4826', belly: '#d89a5a', accent: '#ffb04a', extra: '#4a2414', eye: '#ffe08a' }, glow: '#ffb04a',
    health: 33, power: 13, armour: 2, growth: .24, xp: 21,
    about: 'Turn a light on and there are none. Turn it off and there are forty.',
    moves: [
      { name: 'Scuttle', weight: 3, hurts: .55, hits: 2, windUp: .68, tell: 'It is suddenly somewhere else' },
      { name: 'Bite', weight: 2, hurts: 1.1, windUp: .66, tell: 'The jaws open sideways' },
    ],
  },
  brood_guardian: {
    name: 'Scatterer Brood Guardian', title: 'Working parent', model: 'brood_guardian', levels: [4, 6],
    colours: { body_c: '#5a2f3a', belly: '#d8a07a', accent: '#ff6a4a', extra: '#e8ffb0', eye: '#ffb03a' }, glow: '#e8ffb0',
    health: 67, power: 14.5, armour: 5, growth: .24, xp: 47,
    about: 'Do not look at the eggs. Do not say how many eggs.',
    moves: [
      { name: 'Shell Barge', weight: 3, hurts: 1.3, windUp: 1.15, tell: 'She lowers the armour' },
      { name: 'Bring Your Kids to Work', weight: 2, hurts: .38, hits: 4, windUp: .95, gap: .4, tell: 'Something hatches' },
    ],
  },
  bad_llama: {
    name: 'Bad Llama', title: 'Known to the authorities', model: 'bad_llama', levels: [3, 5],
    colours: { body_c: '#efe3cf', belly: '#fff6e8', accent: '#ff5a1a', extra: '#ffc93a', eye: '#3a2a1a' }, glow: '#ff7a2a',
    health: 56, power: 16, armour: 1, growth: .24, xp: 39,
    about: 'Spits lava. Sells things. Will not say which is the day job.',
    moves: [
      { name: 'Hot Gob', weight: 3, hurts: 1.35, windUp: 1.05, tell: 'It is working something up' },
      { name: 'Rapid Expectoration', weight: 1, hurts: .6, hits: 3, windUp: .9, gap: .58, tell: 'It looks over the sunglasses' },
    ],
  },
  scat_thug: {
    dodge: { fake: .4 },
    name: 'Scat Thug', title: 'Your bins, your problem', model: 'scat_thug', levels: [3, 5],
    colours: { body_c: '#8b8794', belly: '#e8e2dc', accent: '#2f8f7a', extra: '#ffcf3a', eye: '#1a1216' }, glow: '#5ad8b8',
    health: 53, power: 16, armour: 1, growth: .24, xp: 36,
    about: 'A raccoon with a crowbar and a business plan. The plan is the crowbar.',
    moves: [
      { name: 'Aggressive Negotiation', weight: 3, hurts: 1.15, windUp: .85, tell: 'It taps the crowbar. Tap. Tap' },
      { name: 'Quick Rummage', weight: 1, hurts: .5, hits: 3, windUp: .75, gap: .42, tell: 'It is eyeing your pockets' },
    ],
  },
  rot_sticker: {
    name: 'Rot Sticker', title: 'Past its best before', model: 'rot_sticker', levels: [3, 5],
    colours: { body_c: '#c8d84a', belly: '#8a9a3a', accent: '#e84a8a', extra: '#fff2d2', eye: '#1a1216' }, glow: '#d8ff4a',
    health: 36, power: 17.5, armour: 0, growth: .24, xp: 32,
    about: 'It used to say Well Done. Now it goes off.',
    moves: [
      { name: 'Slap On', weight: 3, hurts: 1, windUp: .8, tell: 'It peels itself off the floor' },
      { name: 'Take Down', weight: 1, hurts: 2.1, windUp: 1.7, fake: .5, tell: 'It is swelling up. It smells of exams' },
    ],
  },
  chilly_goat: {
    dodge: { window: .9 },
    name: 'Chilly Goat', title: 'Not a cuddler', model: 'chilly_goat', levels: [4, 6],
    colours: { body_c: '#a8c8e8', belly: '#f2fbff', accent: '#6ad8ff', extra: '#e8fbff', eye: '#2a5a8a' }, glow: '#8af0ff',
    health: 62, power: 16, armour: 3, growth: .24, xp: 42,
    about: 'Left the freezer open. Moved in.',
    moves: [
      { name: 'Cold Shoulder', weight: 3, hurts: 1.2, windUp: .75, tell: 'It scrapes one hoof' },
      { name: 'Brain Freeze', weight: 1, hurts: 1.8, windUp: 1.75, tell: 'The air goes very still' },
    ],
  },
  green_slime: {
    name: 'Green Slime', title: 'Lost and found', model: 'green_slime', levels: [2, 4],
    colours: { body_c: '#5ad04a', belly: '#b8ff8a', accent: '#d8ff6a', extra: '#f6f0e0', eye: '#103a14' }, glow: '#9aff5a',
    health: 64, power: 11.5, armour: 0, growth: .25, xp: 29,
    about: 'Mostly water. The rest is shoes.',
    moves: [
      { name: 'Blorp', weight: 3, hurts: 1.1, windUp: 1.2, tell: 'It wobbles at you' },
      { name: 'Full Hug', weight: 1, hurts: 1.9, windUp: 1.9, fake: .4, tell: 'It opens. All of it opens' },
    ],
  },
  troglodyte_basher: {
    name: 'Troglodyte Basher', title: 'Never skips arm day', model: 'troglodyte_basher', levels: [3, 6],
    colours: { body_c: '#5f7f8f', belly: '#d8d0a0', accent: '#ff4a6a', extra: '#ffe04a', eye: '#ffd24a' }, glow: '#ff6a8a',
    health: 64, power: 16, armour: 3, growth: .24, xp: 44,
    about: 'Counts out loud. Has never got to eight.',
    moves: [
      { name: 'Three Sets', weight: 2, hurts: .55, hits: 3, windUp: 1, gap: .62, tell: '“One…”' },
      { name: 'Personal Best', weight: 2, hurts: 1.35, windUp: 1.05, tell: 'It lifts with its back' },
    ],
  },
  troglodyte_virtuoso: {
    dodge: { speed: 1.12, window: .92 },
    name: 'Troglodyte Virtuoso', title: 'First tongue', model: 'troglodyte_virtuoso', levels: [4, 6],
    colours: { body_c: '#7a5f9a', belly: '#e8d0a8', accent: '#ff6aa8', extra: '#ffe08a', eye: '#c8ff5a' }, glow: '#ff8ac0',
    health: 48, power: 17.5, armour: 0, growth: .24, xp: 47,
    about: 'Trained for eleven years to hit you from over there with that.',
    moves: [
      { name: 'Staccato', weight: 3, hurts: 1.05, windUp: .68, tell: 'The tongue tunes up' },
      { name: 'Crescendo', weight: 2, hurts: .42, hits: 4, windUp: .85, gap: .44, tell: 'It closes its eyes. It feels this one' },
    ],
  },
  tuskling_knight: {
    name: 'Tuskling Knight', title: 'Old money', model: 'tuskling_knight', levels: [4, 6],
    colours: { body_c: '#e8a08a', belly: '#f8d0b8', accent: '#c83a4a', extra: '#ffd24a', eye: '#3a1a1a' }, glow: '#ffd24a',
    health: 62, power: 16, armour: 7, growth: .23, xp: 49,
    about: 'Every dent has a story. Every story is about trousers.',
    moves: [
      { name: 'Have At Thee', weight: 3, hurts: 1.15, windUp: 1, tell: 'He salutes first. It’s only polite' },
      { name: 'For the Buffet', weight: 1, hurts: .8, hits: 2, windUp: 1.1, gap: .7, tell: 'He has seen the buffet' },
    ],
  },
  tuskling_courtesan: {
    dodge: { fake: .5 },
    name: 'Tuskling Courtesan', title: 'Lady of the ham', model: 'tuskling_courtesan', levels: [5, 7],
    colours: { body_c: '#f0b0a0', belly: '#ffd8c8', accent: '#7a4ad8', extra: '#ffe08a', eye: '#3a1a3a' }, glow: '#b88aff',
    health: 56, power: 19, armour: 2, growth: .23, xp: 55,
    about: 'Her dance card is full. You’re on it.',
    moves: [
      { name: 'Fan Mail', weight: 3, hurts: .65, hits: 2, windUp: .8, gap: .46, tell: 'The fan snaps shut' },
      { name: 'Curtsey', weight: 2, hurts: 1.5, windUp: 1.25, fake: .7, tell: 'She bows. The tusks do not' },
    ],
  },
  /* ---------- FLOOR 1, our own ---------- */
  feral_trolley: {
    dodge: { fake: .3 },
    name: 'Feral Trolley', title: 'One wheel has views', model: 'feral_trolley', levels: [2, 5],
    colours: { body_c: '#2c3350', belly: '#5a6a8a', accent: '#e83a3a', extra: '#c8d2e0', eye: '#ffb02a' }, glow: '#ffb02a',
    health: 48, power: 14.5, armour: 4, growth: .24, xp: 34,
    about: 'It wants its pound back. It wants everyone’s pound back.',
    moves: [
      { name: 'Clean-up, Aisle You', weight: 3, hurts: 1.2, windUp: .78, tell: 'It rolls back a little' },
      { name: 'Wonky Wheel', weight: 1, hurts: 1.45, windUp: 1.2, fake: .75, tell: 'It’s going left. It’s going… left?' },
    ],
  },
  /* ---------- bosses: boss: true, and what their box holds ---------- */
  rent_collector: {
    dodge: { fake: .2 },
    name: 'The Rent Collector', title: 'Landlord of the first Stairwell', model: 'rent_collector', boss: true, tier: 'borough', scale: 1.15,
    colours: { body_c: '#86a85c', belly: '#dfe2a8', accent: '#ffc23a', extra: '#b43a50', eye: '#ffcf3a' }, glow: '#ffc23a',
    health: 161, power: 17.5, armour: 5, growth: .12, xp: 154, level: 7,
    box: ['boss', 'gold'],
    about: 'He owns the stairs. He would like to discuss the stairs.',
    moves: [
      { name: 'Final Notice', weight: 3, hurts: 1, windUp: .95, tell: 'He raises the key' },
      { name: 'Itemised Bill', weight: 2, hurts: .5, hits: 3, windUp: .85, tell: 'He opens the case' },
      { name: 'Eviction', weight: 1, hurts: 1.9, windUp: 1.7, tell: 'He tips his hat. Slowly' },
    ],
    angry: { below: .5, power: 1.15, windUp: .85, line: 'He is adding interest.' },   // under half health
  },
  /* neighbourhood bosses: they stand on a spot of their own out in the streets */
  fly_tipper: {
    dodge: { fake: .2 },
    name: 'The Fly-Tipper', title: 'Neighbourhood boss', model: 'fly_tipper', boss: true, tier: 'neighbourhood', scale: 1.05,
    colours: { body_c: '#7a8a6a', belly: '#b8b88a', accent: '#ffb71a', extra: '#4a9ad8', eye: '#ff8a3a' }, glow: '#ffb71a',
    health: 168, power: 17, armour: 5, growth: .12, xp: 132, level: 7,
    box: ['boss', 'bronze'],
    about: 'A troll who took a skip for a walk. If you lost a sofa this year, he has it.',
    moves: [
      { name: 'White Goods', weight: 2, hurts: 1.5, windUp: 1.3, tell: 'He picks a washing machine' },
      { name: 'Load of Rubbish', weight: 3, hurts: .42, hits: 4, windUp: 1, gap: .5, tell: 'The skip tips' },
      { name: 'Something in the Sofa', weight: 1, hurts: .6, hits: 3, windUp: .85, gap: .38, tell: 'The sofa is moving. It has legs' },
    ],
    angry: { below: .45, power: 1.15, windUp: .87, line: 'He’s stopped sorting the recycling.' },
  },
  gaffer_sprocket: {
    dodge: { fake: .25 },
    name: 'Gaffer Sprocket', title: 'Neighbourhood boss', model: 'gaffer_sprocket', boss: true, tier: 'neighbourhood', scale: 1.1,
    colours: { body_c: '#2fb8a4', belly: '#a8f0dc', accent: '#ffb71a', extra: '#3a4258', eye: '#ffd24a' }, glow: '#ff9a3a',
    health: 166, power: 17.5, armour: 7, growth: .12, xp: 156, level: 8,
    box: ['boss', 'bronze'],
    about: 'Goblin in charge. The dozer has teeth because he asked for teeth.',
    moves: [
      { name: 'Double Shift', weight: 3, hurts: .72, hits: 2, windUp: .85, gap: .42, tell: 'Both saws spin up' },
      { name: 'Blade Down', weight: 2, hurts: 1.7, windUp: 1.45, fake: .6, tell: 'The dozer grins' },
      { name: 'Health and Safety', weight: 1, hurts: .36, hits: 5, windUp: 1.1, gap: .46, tell: 'He shouts it down the megaphone' },
    ],
    angry: { below: .5, power: 1.12, windUp: .85, line: 'The boiler is making a new noise.' },
  },
  personal_trainer: {
    dodge: { speed: 1.05 },
    name: 'The Personal Trainer', title: 'Neighbourhood boss', model: 'personal_trainer', boss: true, tier: 'neighbourhood', scale: 1.08,
    colours: { body_c: '#e8862a', belly: '#ffe0a0', accent: '#ff2b7c', extra: '#23e5e8', eye: '#fff04a' }, glow: '#ff6a3a',
    health: 179, power: 19, armour: 4, growth: .12, xp: 180, level: 9,
    box: ['boss', 'bronze'],
    about: 'He believes in you. He believes you can lift this. It’s on fire.',
    moves: [
      { name: 'Drop Set', weight: 3, hurts: .45, hits: 4, windUp: 1, gap: .55, tell: '“And four more!”' },
      { name: 'Feel the Burn', weight: 2, hurts: 1.45, windUp: 1.1, tell: 'He winds up the kettlebell' },
      { name: 'One More', weight: 2, hurts: 1.2, windUp: .95, fake: .9, tell: '“Last one!” It is never the last one' },
    ],
    angry: { below: .4, power: 1.15, windUp: .84, line: 'The vein in his neck has its own vein.' },
  },
  /* a borough boss: much bigger, and beating it opens the Stairwells too */
  boar_ball: {
    dodge: { gap: .5 },
    name: 'The Boar Ball', title: 'Borough boss', model: 'boar_ball', boss: true, tier: 'borough', scale: 1.05,
    colours: { body_c: '#e8958a', belly: '#f8c8b8', accent: '#c83a6a', extra: '#ffd24a', eye: '#2a1218' }, glow: '#ff9ab8',
    health: 258, power: 20.5, armour: 6, growth: .115, xp: 540, level: 15,
    box: ['boss', 'silver'],
    about: 'A society ball that got out of hand, then rolled down a hill. Forty guests, one direction.',
    moves: [
      { name: 'The Waltz', weight: 3, hurts: .6, hits: 3, windUp: 1.05, gap: .66, tell: 'One, two, three. One, two…' },
      { name: 'Rolling Stock', weight: 2, hurts: 1.8, windUp: 1.6, fake: .4, tell: 'It rolls back up the street' },
      { name: 'Everybody Join In', weight: 1, hurts: .32, hits: 6, windUp: 1.1, gap: .43, tell: 'All the trotters come out' },
    ],
    angry: { below: .5, power: 1.12, windUp: .85, line: 'The band has started playing faster.' },
  },
};
