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

   A new floor's worth of them starts below its own heading. Which kinds come from the Dungeon Crawler Carl books, on which floor and at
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
    blasts: true,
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
    blasts: true,                       // throws things that go off: some classes don't mind that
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
    blasts: true,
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
  /* ---------- FLOOR 2, kinds from the books ---------- */
  brindle_grub: {
    name: 'Brindle Grub', title: 'Five more minutes', model: 'brindle_grub', levels: [2, 5], scale: 1.1,
    colours: { body_c: '#e8c890', belly: '#fff0d0', accent: '#3a8ae0', extra: '#ffb02a', eye: '#2a1a1a' }, glow: '#ffb02a',
    health: 52, power: 17, armour: 1, growth: .24, xp: 28,
    about: 'Will become something terrible. Not yet. It’s cosy.',
    moves: [
      { name: 'Roll Over', weight: 3, hurts: 1.1, windUp: 1.1, tell: 'It wriggles round to face you' },
      { name: 'Zip', weight: 1, hurts: .6, hits: 2, windUp: .8, gap: .4, tell: 'The zip comes down' },
    ],
  },
  cow_tailed_grub: {
    dodge: { fake: .25 },
    name: 'Cow-Tailed Brindle Grub', title: 'Udderly unfinished', model: 'cow_tailed_grub', levels: [3, 7],
    colours: { body_c: '#f6efe4', belly: '#ffc8c0', accent: '#3a2c34', extra: '#ffc93a', eye: '#2a1a1a' }, glow: '#ffc93a',
    health: 67, power: 18, armour: 2, growth: .24, xp: 37,
    about: 'Halfway through turning into something, it saw a cow.',
    moves: [
      { name: 'Swat', weight: 3, hurts: .6, hits: 2, windUp: .9, gap: .5, tell: 'The tail lifts. Politely' },
      { name: 'Full Fat', weight: 2, hurts: 1.5, windUp: 1.3, tell: 'The bell stops ringing' },
    ],
  },
  brindled_vespa: {
    dodge: { speed: 1.15, window: .9 },
    name: 'Brindled Vespa', title: 'No licence', model: 'brindled_vespa', levels: [7, 11],
    colours: { body_c: '#ffc21a', belly: '#fff0b0', accent: '#e8304a', extra: '#c8f0ff', eye: '#1a1020' }, glow: '#ffe04a',
    health: 72, power: 24, armour: 2, growth: .22, xp: 80,
    about: 'What the grubs turn into. It doesn’t signal, either.',
    moves: [
      { name: 'Drive-By', weight: 3, hurts: 1, windUp: .66, tell: 'You hear the engine first' },
      { name: 'Acid Reflux', weight: 2, hurts: .45, hits: 4, windUp: .9, gap: .42, tell: 'It’s leaking something green' },
      { name: 'Sting in the Tailpipe', weight: 1, hurts: 1.9, windUp: 1.4, fake: .7, tell: 'It reverses. It never reverses' },
    ],
  },
  mind_horror: {
    dodge: { fake: .55, window: .92 },
    name: 'Mind Horror', title: 'Overthinking it', model: 'mind_horror', levels: [4, 9],
    colours: { body_c: '#f08ab8', belly: '#ffd0e0', accent: '#8af0ff', extra: '#7a3aa8', eye: '#fff04a' }, glow: '#8af0ff',
    health: 43, power: 22.5, armour: 0, growth: .24, xp: 51,
    about: 'It knows what you’re thinking. It’s disappointed.',
    moves: [
      { name: 'Intrusive Thought', weight: 3, hurts: 1.1, windUp: .85, tell: 'You suddenly remember school' },
      { name: 'Spiral', weight: 2, hurts: .5, hits: 3, windUp: .95, gap: .6, tell: 'And another thing. And another' },
    ],
  },
  danger_dingo: {
    dodge: { speed: 1.08 },
    name: 'Danger Dingo', title: 'Site supervisor', model: 'danger_dingo', levels: [5, 10],
    colours: { body_c: '#e09a4a', belly: '#ffe8c0', accent: '#d8ff2a', extra: '#ff4a2a', eye: '#3a2010' }, glow: '#d8ff2a',
    health: 70, power: 21, armour: 3, growth: .23, xp: 53,
    about: 'Wears high visibility. Prefers you don’t get the chance.',
    moves: [
      { name: 'Hazard', weight: 3, hurts: 1.2, windUp: .78, tell: 'The light on its back goes round' },
      { name: 'Mind the Gap', weight: 2, hurts: .65, hits: 2, windUp: .8, gap: .75, tell: 'It snaps once, to check the distance' },
    ],
  },
  kobold: {
    dodge: { fake: .3 },
    name: 'Kobold', title: 'Kitchen staff', model: 'kobold', levels: [4, 10],
    colours: { body_c: '#c8483a', belly: '#ffd08a', accent: '#3a6ad0', extra: '#c8d2e0', eye: '#ffe04a' }, glow: '#ffb02a',
    health: 60, power: 20, armour: 2, growth: .23, xp: 46,
    about: 'The candle is for light. The fork is for you.',
    moves: [
      { name: 'Fork Off', weight: 3, hurts: .55, hits: 2, windUp: .75, gap: .44, tell: 'The big fork comes round' },
      { name: 'Serving Suggestion', weight: 1, hurts: 1.7, windUp: 1.35, fake: .5, tell: 'It looks at you, then at the pan' },
    ],
  },
  clurichaun: {
    dodge: { gap: .5 },
    name: 'Clurichaun', title: 'One for the road', model: 'clurichaun', levels: [3, 6], scale: 1.1,
    colours: { body_c: '#f0b48a', belly: '#ffd8b8', accent: '#3aa85a', extra: '#ff7a2a', eye: '#2a6a4a' }, glow: '#7aff9a',
    health: 52, power: 18, armour: 1, growth: .24, xp: 39,
    about: 'A leprechaun’s cousin. The gold went on snacks.',
    moves: [
      { name: 'Potshot', weight: 3, hurts: .5, hits: 3, windUp: .85, tell: 'He closes one eye. Then the other one' },
      { name: 'Last Orders', weight: 1, hurts: 1.6, windUp: 1.3, fake: .8, tell: 'He nearly falls over. Nearly' },
    ],
  },
  laminak: {
    dodge: { window: .88 },
    name: 'Laminak', title: 'Your line manager', model: 'laminak', levels: [6, 11],
    colours: { body_c: '#a8d8c8', belly: '#e0fff0', accent: '#4a2a6a', extra: '#ffb8f0', eye: '#d83a8a' }, glow: '#ffb8f0',
    health: 64, power: 22.5, armour: 2, growth: .22, xp: 67,
    about: 'Wings, a clipboard, and a list. You’re on the list. You’re the list.',
    moves: [
      { name: 'Quick Word', weight: 3, hurts: 1.15, windUp: .72, tell: '“Have you got a second?”' },
      { name: 'Action Points', weight: 2, hurts: .5, hits: 4, windUp: .9, gap: .5, tell: 'She clicks the pen. Four times' },
    ],
  },
  bugaboo: {
    dodge: { fake: .6 },
    name: 'Bugaboo', title: 'Under the bed', model: 'bugaboo', levels: [4, 10],
    colours: { body_c: '#5a4a9a', belly: '#8a7ad0', accent: '#ff9a3a', extra: '#fff2dc', eye: '#fff6c0' }, glow: '#ffb86a',
    health: 62, power: 20, armour: 1, growth: .23, xp: 48,
    about: 'Lives under the bed. Has your other slipper. Has everyone’s.',
    moves: [
      { name: 'Boo', weight: 3, hurts: 1.25, windUp: .95, tell: 'The nightlight goes out' },
      { name: 'Ankle Grab', weight: 2, hurts: .6, hits: 3, windUp: .8, gap: .62, tell: 'Something brushes your foot' },
    ],
  },
  /* ---------- FLOOR 2, our own ---------- */
  sat_nag: {
    dodge: { fake: .7 },
    name: 'Sat Nag', title: 'Recalculating', model: 'sat_nag', levels: [4, 9],
    colours: { body_c: '#a06a4a', belly: '#f0d0a8', accent: '#2ac86a', extra: '#23b8ff', eye: '#1a2030' }, glow: '#23b8ff',
    health: 72, power: 20, armour: 2, growth: .23, xp: 53,
    about: 'It knows a short cut. It has known this short cut for six days.',
    moves: [
      { name: 'Turn Around When Possible', weight: 3, hurts: 1.3, windUp: 1.0, tell: 'It turns round. It has back legs' },
      { name: 'Bear Left', weight: 2, hurts: .7, hits: 2, windUp: .9, gap: .6, tell: '“In four metres, bear.”' },
    ],
  },
  cone_crab: {
    name: 'Contraflow Crab', title: 'Works until March', model: 'cone_crab', levels: [5, 10],
    colours: { body_c: '#3a7ad0', belly: '#a8d0ff', accent: '#ff7a1a', extra: '#fff2e0', eye: '#fff04a' }, glow: '#ff9a3a',
    health: 67, power: 18, armour: 9, growth: .22, xp: 57,
    about: 'Moved into the roadworks. Applied to extend the roadworks.',
    moves: [
      { name: 'Merge in Turn', weight: 3, hurts: .6, hits: 2, windUp: 1, gap: .48, tell: 'Left cone. Right cone' },
      { name: 'Road Closed', weight: 1, hurts: 1.75, windUp: 1.5, tell: 'It goes sideways, with purpose' },
    ],
  },
  /* ---------- FLOOR 3, kinds from the books ---------- */
  street_urchin: {
    dodge: { fake: .35 },
    name: 'Street Urchin', title: 'Spare any change', model: 'street_urchin', levels: [8, 11],
    colours: { body_c: '#4a3a7a', belly: '#8a78c8', accent: '#c8703a', extra: '#ffd24a', eye: '#f4ecff' }, glow: '#ffd24a',
    health: 61, power: 23.5, armour: 6, growth: .2, xp: 70,
    about: 'It picks pockets. It has no hands. Work out the rest yourself.',
    moves: [
      { name: 'Hug', weight: 2, hurts: 1.4, windUp: 1.1, tell: 'It opens its arms. It’s all arms' },
      { name: 'Light Fingers', weight: 3, hurts: .5, hits: 3, windUp: .75, gap: .42, tell: 'It tips its cap' },
    ],
  },
  circus_lemur: {
    dodge: { speed: 1.15, gap: .4 },
    name: 'Former Circus Lemur', title: 'Between contracts', model: 'circus_lemur', levels: [8, 11],
    colours: { body_c: '#8a8a9c', belly: '#f2ecf4', accent: '#e0304a', extra: '#ffd24a', eye: '#2a2030' }, glow: '#ffd24a',
    health: 53, power: 24.5, armour: 2, growth: .2, xp: 74,
    about: 'Juggles five knives. Six, if you count the one it’s about to give you.',
    moves: [
      { name: 'Matinee', weight: 3, hurts: .45, hits: 4, windUp: .8, gap: .42, tell: 'It has started juggling' },
      { name: 'For My Next Trick', weight: 1, hurts: 1.7, windUp: 1.3, fake: .8, tell: 'It asks for a volunteer' },
    ],
  },
  clown: {
    dodge: { fake: .6 },
    name: 'Clown', title: 'Has a car', model: 'clown', levels: [9, 12],
    colours: { body_c: '#f8f0e8', belly: '#ffffff', accent: '#23b8e8', extra: '#ff8a1a', eye: '#2a1a3a' }, glow: '#ff5ab0',
    health: 68, power: 21.5, armour: 3, growth: .2, xp: 86,
    about: 'The car seats one. Forty of them came in it.',
    moves: [
      { name: 'Balloon Animal', weight: 3, hurts: 1.15, windUp: .85, tell: 'It’s a sword. It says it’s a dog' },
      { name: 'Custard', weight: 2, hurts: .6, hits: 3, windUp: .95, gap: .62, tell: 'He looks behind you' },
      { name: 'The Horn', weight: 1, hurts: 1.9, windUp: 1.5, fake: 1, tell: 'Honk? Not yet. Honk? Not yet' },
    ],
  },
  shambling_berserker: {
    dodge: { window: .9 },
    name: 'Shambling Berserker', title: 'Overdue a trim', model: 'shambling_berserker', levels: [11, 14],
    colours: { body_c: '#3f5a4a', belly: '#7a9a6a', accent: '#ff5a3a', extra: '#c8d2e0', eye: '#ff4a2a' }, glow: '#ffb83a',
    health: 88, power: 21.5, armour: 6, growth: .19, xp: 110,
    about: 'Worse in the dark. That’s why it carries the lamp post: so it can put it out.',
    moves: [
      { name: 'Lights Out', weight: 3, hurts: 1.35, windUp: 1.1, tell: 'The lamp swings back' },
      { name: 'Hedge Fund', weight: 2, hurts: .65, hits: 3, windUp: .95, gap: .55, tell: 'Every twig on it stands up' },
    ],
  },
  shadow_leak: {
    dodge: { speed: 1.08, fake: .5 },
    name: 'Shadow Leak', title: 'Drip', model: 'shadow_leak', levels: [13, 16],
    colours: { body_c: '#1c1430', belly: '#3a2a6a', accent: '#b8763a', extra: '#8af0ff', eye: '#f4f0ff' }, glow: '#8af0ff',
    health: 68, power: 26.5, armour: 1, growth: .19, xp: 128,
    about: 'You called about the dark coming through the ceiling. This is him.',
    moves: [
      { name: 'Drip', weight: 3, hurts: .5, hits: 3, windUp: .8, gap: .7, tell: 'Drip' },
      { name: 'Burst Pipe', weight: 1, hurts: 1.9, windUp: 1.35, fake: .6, tell: 'The tap turns by itself' },
    ],
  },
  mold_lion: {
    dodge: { speed: 1.05 },
    name: 'Mold Lion', title: 'Back of the fridge', model: 'mold_lion', levels: [14, 17],
    colours: { body_c: '#c8b478', belly: '#efe6c0', accent: '#e0503a', extra: '#7ad8a0', eye: '#3a4a2a' }, glow: '#7ad8a0',
    health: 101, power: 25, armour: 4, growth: .19, xp: 150,
    about: 'Beat it and it grows back. Beat it and don’t breathe in.',
    moves: [
      { name: 'Best Before', weight: 3, hurts: 1.2, windUp: .75, tell: 'It licks a toadstool' },
      { name: 'Spore Loser', weight: 2, hurts: .4, hits: 5, windUp: .95, gap: .44, tell: 'It shakes its mane. Hold your breath' },
    ],
  },
  krasue: {
    dodge: { speed: 1.1, window: .88, fake: .3 },
    name: 'Krasue', title: 'Just popped out', model: 'krasue', levels: [15, 18],
    colours: { body_c: '#f0e0d8', belly: '#ffd8d0', accent: '#e02a5a', extra: '#ffb84a', eye: '#ff3a5a' }, glow: '#ff5a7a',
    health: 73, power: 29, armour: 1, growth: .19, xp: 165,
    about: 'Leaves her body at home. It’s got things to do.',
    moves: [
      { name: 'Heads Up', weight: 3, hurts: 1.15, windUp: .66, tell: 'The lanterns flicker, bottom to top' },
      { name: 'Hairpin Turn', weight: 2, hurts: .48, hits: 4, windUp: .85, gap: .42, tell: 'She takes out a hairpin. Another' },
    ],
  },
  brain_boiler: {
    dodge: { fake: .35 },
    name: 'Brain Boiler', title: 'Simmering', model: 'brain_boiler', levels: [10, 14],
    colours: { body_c: '#c87a4a', belly: '#ffd8a0', accent: '#3ac8b8', extra: '#ff9ac0', eye: '#fff4a0' }, glow: '#ff9ac0',
    health: 73, power: 23, armour: 8, growth: .19, xp: 104,
    about: 'Do not disturb while it’s thinking. It’s nearly done thinking. It’s whistling.',
    moves: [
      { name: 'Oven Glove', weight: 3, hurts: 1.15, windUp: .9, tell: 'It pulls the glove on properly' },
      { name: 'Rolling Boil', weight: 1, hurts: 2, windUp: 1.6, fake: .5, tell: 'The whistle starts. It’s climbing' },
    ],
  },
  ruin_flocker: {
    dodge: { gap: .42 },
    name: 'Ruin Flocker', title: 'Grade II listed', model: 'ruin_flocker', levels: [9, 13], scale: 1.1,
    colours: { body_c: '#a8a0b4', belly: '#d8d0dc', accent: '#c8553a', extra: '#5ac8a0', eye: '#ffb02a' }, glow: '#c8b0d8',
    health: 59, power: 19, armour: 12, growth: .19, xp: 88,
    about: 'A pigeon made of the building it used to sit on. The building was fine with it.',
    moves: [
      { name: 'Peck', weight: 3, hurts: .55, hits: 3, windUp: .72, tell: 'It walks round you in a circle' },
      { name: 'Falling Masonry', weight: 1, hurts: 1.8, windUp: 1.4, tell: 'It takes off. It should not take off' },
    ],
  },
  ink_elemental: {
    name: 'Ink Elemental', title: 'Not the washable kind', model: 'ink_elemental', levels: [11, 15],
    colours: { body_c: '#1a2a6a', belly: '#3a5ad0', accent: '#d8203a', extra: '#fff4dc', eye: '#ffffff' }, glow: '#4a7aff',
    health: 86, power: 23, armour: 2, growth: .19, xp: 116,
    about: 'Blue ink and red ink that shared a bottle and fell out. You’re the blotting paper.',
    moves: [
      { name: 'Red Pen', weight: 3, hurts: 1.2, windUp: .85, tell: 'It underlines you' },
      { name: 'Run-On Sentence', weight: 2, hurts: .42, hits: 5, windUp: 1, gap: .48, tell: 'And then, and then, and then' },
    ],
  },
  /* ---------- bosses: boss: true, and what their box holds ---------- */
  rent_collector: {
    dodge: { fake: .2 },
    name: 'The Rent Collector', title: 'Landlord of the first Stairwell', model: 'rent_collector', boss: true, tier: 'borough', scale: 1.15,
    colours: { body_c: '#86a85c', belly: '#dfe2a8', accent: '#ffc23a', extra: '#b43a50', eye: '#ffcf3a' }, glow: '#ffc23a',
    health: 161, power: 17.5, armour: 5, growth: .12, xp: 154, level: 7,
    box: ['boss', 'silver'],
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
    blasts: true,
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
    health: 258, power: 18.5, armour: 6, growth: .115, xp: 540, level: 15,
    box: ['boss', 'silver'],
    about: 'A society ball that got out of hand, then rolled down a hill. Forty guests, one direction.',
    moves: [
      { name: 'The Waltz', weight: 3, hurts: .6, hits: 3, windUp: 1.05, gap: .66, tell: 'One, two, three. One, two…' },
      { name: 'Rolling Stock', weight: 2, hurts: 1.8, windUp: 1.6, fake: .4, tell: 'It rolls back up the street' },
      { name: 'Everybody Join In', weight: 1, hurts: .32, hits: 6, windUp: 1.1, gap: .43, tell: 'All the trotters come out' },
    ],
    angry: { below: .5, power: 1.12, windUp: .85, line: 'The band has started playing faster.' },
  },
  /* ---------- Floor 2's bosses ---------- */
  dead_end: {                            // sits on the Stairwells of Floor 2
    dodge: { fake: .3, window: 1.05 },
    name: 'The Dead End', title: 'The wall on the second Stairwell', model: 'dead_end', boss: true, tier: 'borough', scale: 1.04,
    colours: { body_c: '#a8553f', belly: '#c88a6a', accent: '#2a6ad8', extra: '#d8c8b0', eye: '#ffe04a' }, glow: '#ffe04a',
    health: 224, power: 25, armour: 8, growth: .11, xp: 200, level: 13,
    box: ['boss', 'silver'],
    about: 'Every maze has one. This one gets up and walks over to you.',
    moves: [
      { name: 'No Through Road', weight: 3, hurts: 1.05, windUp: 1.05, tell: 'It leans' },
      { name: 'Brick by Brick', weight: 3, hurts: .42, hits: 4, windUp: .9, gap: .5, tell: 'It picks a brick out of itself' },
      { name: 'One-Way System', weight: 2, hurts: .75, hits: 2, windUp: .95, gap: .8, fake: .55, tell: 'It points the other way' },
      { name: 'Structural Collapse', weight: 1, hurts: 2, windUp: 1.75, tell: 'It’s coming down. All of it' },
    ],
    angry: { below: .45, power: 1.14, windUp: .87, line: 'It’s cracking. That’s worse, somehow.' },
  },
  the_upline: {
    dodge: { fake: .35 },
    name: 'The Upline', title: 'Neighbourhood boss', model: 'the_upline', boss: true, tier: 'neighbourhood',
    colours: { body_c: '#e85a7a', belly: '#ffc0c8', accent: '#ffd24a', extra: '#23c8b8', eye: '#fff8e0' }, glow: '#23e5c8',
    health: 193, power: 20.5, armour: 5, growth: .115, xp: 210, level: 10,
    box: ['boss', 'bronze'],
    about: 'Eight arms, eight products. She isn’t selling, she’s sharing an opportunity.',
    moves: [
      { name: 'Be Your Own Boss', weight: 3, hurts: .45, hits: 4, windUp: .95, gap: .5, tell: '“Have you got four minutes?”' },
      { name: 'Free Sample', weight: 2, hurts: 1.5, windUp: 1.15, fake: .5, tell: 'She uncorks the green one' },
      { name: 'Everyone You Know', weight: 1, hurts: .28, hits: 8, windUp: 1.2, gap: .44, tell: 'All eight arms go up' },
    ],
    angry: { below: .5, power: 1.12, windUp: .86, line: 'You’ve upset the pyramid. It isn’t a pyramid.' },
  },
  gerbil_wheel: {
    dodge: { speed: 1.12, fake: .3 },
    name: 'Biscuit the Frenzied Gerbil', title: 'Neighbourhood boss', model: 'gerbil_wheel', boss: true, tier: 'neighbourhood', scale: 1.08,
    colours: { body_c: '#e0b070', belly: '#fff2dc', accent: '#ff2b7c', extra: '#c8d2e0', eye: '#ff3a3a' }, glow: '#ff5a9a',
    health: 187, power: 22.5, armour: 3, growth: .115, xp: 240, level: 11,
    box: ['boss', 'bronze'],
    about: 'A class pet nobody took home for the summer. Eleven summers ago.',
    moves: [
      { name: 'Going Nowhere Fast', weight: 3, hurts: .8, hits: 2, windUp: .75, gap: .42, tell: 'The wheel starts to hum' },
      { name: 'Flat Out', weight: 2, hurts: .34, hits: 6, windUp: .95, gap: .42, tell: 'You can’t see the legs any more' },
      { name: 'Emergency Stop', weight: 1, hurts: 2, windUp: 1.5, fake: 1, tell: 'It stops. It looks at you' },
    ],
    angry: { below: .45, power: 1.1, windUp: .82, line: 'Somebody has given it sugar.' },
  },
  /* ---------- only out in the last days of a floor: `fromDay` in the floor's rules (docs/DAYS.md) ---------- */
  last_orders: {                         // Floor 1, from Day 6
    dodge: { fake: .3, gap: .55 },
    name: 'Last Orders Len', title: 'Neighbourhood boss, closing up', model: 'last_orders', boss: true, tier: 'neighbourhood', scale: 1.05,
    colours: { body_c: '#a8705a', belly: '#e0b094', accent: '#ffc23a', extra: '#2a6a5a', eye: '#3a2418' }, glow: '#ffc23a',
    health: 226, power: 24, armour: 6, growth: .115, xp: 330, level: 13,
    box: ['boss', 'bronze'],
    about: 'A walrus with a pub and no pub. He’s been calling time since the ceiling came down.',
    moves: [
      { name: 'Ding', weight: 3, hurts: .62, hits: 3, windUp: 1, gap: .6, tell: 'He lifts the bell' },
      { name: 'Drink Up, Please', weight: 2, hurts: 1.5, windUp: 1.15, fake: .45, tell: 'He slides a pint along nothing' },
      { name: 'You Don’t Have To Go Home', weight: 1, hurts: 2, windUp: 1.7, tell: 'He breathes in. The tusks go up' },
    ],
    angry: { below: .5, power: 1.12, windUp: .86, line: 'He’s turned the lights on. All of them.' },
  },
  removal_bear: {                        // Floor 2, from Day 7
    dodge: { fake: .35 },
    name: 'Careful & Sons', title: 'Neighbourhood boss, house clearances', model: 'removal_bear', boss: true, tier: 'neighbourhood', scale: 1.04,
    colours: { body_c: '#5a4a78', belly: '#a898c8', accent: '#ffb71a', extra: '#35c8a0', eye: '#ffe04a' }, glow: '#ffb71a',
    health: 250, power: 28, armour: 8, growth: .11, xp: 420, level: 18,
    box: ['boss', 'bronze'],
    about: 'There are no sons. There’s one bear, one wardrobe, and a list with your street on it.',
    moves: [
      { name: 'To Me', weight: 3, hurts: .8, hits: 2, windUp: 1, gap: .7, tell: 'It backs up. It’s beeping' },
      { name: 'To You', weight: 2, hurts: 1.7, windUp: 1.3, fake: .5, tell: 'The wardrobe is coming round' },
      { name: 'Mind the Paintwork', weight: 1, hurts: .4, hits: 5, windUp: 1.05, gap: .45, tell: 'Everything on its back starts to slide' },
    ],
    angry: { below: .45, power: 1.13, windUp: .85, line: 'It’s put the wardrobe down. It needs both hands for this.' },
  },
  /* not for fighting: it wanders the floor so you learn to walk away */
  rage_elemental: {
    dodge: { speed: 1.1, window: .85, fake: .4 },
    name: 'Rage Elemental', title: 'Leave it. Just leave it', model: 'rage_elemental', boss: true, tier: 'city',
    colours: { body_c: '#3a2030', belly: '#ff5a1a', accent: '#ff7a1a', extra: '#ffd24a', eye: '#fff6a0' }, glow: '#ff7a1a',
    health: 230, power: 24, armour: 10, growth: .11, xp: 900, level: 93,
    box: ['boss', 'gold'],
    about: 'It wanted one page. One. The printer had another idea.',
    moves: [
      { name: 'Paper Jam', weight: 3, hurts: .8, hits: 3, windUp: .9, gap: .46, tell: 'The printer is beeping' },
      { name: 'Reply All', weight: 1, hurts: 2.4, windUp: 1.4, tell: 'It breathes in through its nose' },
    ],
    angry: { below: .5, power: 1.2, windUp: .8, line: 'It has found the toner.' },
  },
  /* ---------- Floor 3's bosses ---------- */
  big_wheels_beryl: {
    dodge: { speed: 1.08, fake: .25 },
    name: 'Big Wheels Beryl', title: 'Neighbourhood boss', model: 'big_wheels_beryl', boss: true, tier: 'neighbourhood',
    colours: { body_c: '#a888b8', belly: '#f0c8d0', accent: '#23e5c8', extra: '#ff2b7c', eye: '#3a1a3a' }, glow: '#23e5c8',
    health: 264, power: 27, armour: 8, growth: .1, xp: 330, level: 19,
    box: ['boss', 'bronze'],
    about: 'A hippo on roller skates. She has six birds, no brakes and one lap to go.',
    moves: [
      { name: 'Hip Check', weight: 3, hurts: 1.4, windUp: .95, tell: 'She drops her shoulder' },
      { name: 'Bird Strike', weight: 2, hurts: .3, hits: 6, windUp: .9, gap: .42, tell: 'All the birds look at you' },
      { name: 'Lap of Honour', weight: 1, hurts: .9, hits: 3, windUp: 1.3, gap: .8, tell: 'She goes round the block. You can hear her' },
    ],
    angry: { below: .5, power: 1.12, windUp: .84, line: 'She’s taken her helmet off. That’s against the rules. All of them.' },
  },
  maestro_bindweed: {
    dodge: { speed: 1.1, window: .88, fake: .45 },
    name: 'Maestro Bindweed', title: 'City boss', model: 'maestro_bindweed', boss: true, tier: 'city',
    colours: { body_c: '#4a8a3a', belly: '#a8d86a', accent: '#d8203a', extra: '#f4e8ff', eye: '#ffe04a' }, glow: '#a8ff5a',
    health: 360, power: 34, armour: 10, growth: .1, xp: 1500, level: 85,
    box: ['boss', 'gold'],
    about: 'The ringmaster is long gone. The weed that ate him still knows the running order.',
    moves: [
      { name: 'Crack of the Whip', weight: 3, hurts: 1.2, windUp: .8, tell: 'The vine uncurls, all of it' },
      { name: 'Ladies and Gentlemen', weight: 2, hurts: .45, hits: 5, windUp: 1, gap: .46, tell: 'Every flower turns to face you' },
      { name: 'Grand Finale', weight: 1, hurts: 2.3, windUp: 1.7, fake: 1, tell: 'He bows. He’s still bowing' },
    ],
    angry: { below: .5, power: 1.15, windUp: .82, line: 'The tent has started to grow.' },
  },
  /* wanders about; not for fighting */
  village_guard: {
    dodge: { window: .85 },
    name: 'Village Guard Swordsman', title: 'Move along', model: 'village_guard', boss: true, tier: 'city',
    colours: { body_c: '#c4ccdc', belly: '#e8ecf4', accent: '#2a6ae0', extra: '#ffd24a', eye: '#8af0ff' }, glow: '#8af0ff',
    health: 280, power: 25, armour: 18, growth: .1, xp: 1200, level: 75,
    box: ['boss', 'gold'],
    about: 'He isn’t here for you. Please don’t give him a reason. He has a form for reasons.',
    moves: [
      { name: 'First Warning', weight: 3, hurts: 1.4, windUp: .9, tell: 'He clears his throat. It echoes in there' },
      { name: 'Second and Third Warning', weight: 1, hurts: 1.1, hits: 2, windUp: 1.1, gap: .5, tell: 'He turns a page' },
    ],
    angry: { below: .5, power: 1.15, windUp: .85, line: 'He’s stopped being polite. He’s very sorry.' },
  },
};
