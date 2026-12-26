/* =====================================================================
   UNIQUE GEAR                                     guide: docs/MAGIC-GEAR.md
   One of a kind, with a fixed set of powers and catches from
   content/effects.js. You never find one twice while you still have it.

   from     'books' = the books' own piece (docs/UNIQUES-FROM-THE-BOOKS.md):
            their name and powers, our look and our words. Very rare
            'ours'  = designed by us: one idea, where the power and the catch
            belong together and ask you to play a certain way
   tier     the tier it always comes in. Its level is yours when you find it
   effects  names from content/effects.js
   stats    as on any gear (docs/STATS.md)
   find     { floor: 1 } the first floor it can turn up on, in any Loot Box.
            { boss: 'gaffer_sprocket' } this boss's box can hold it, from the
            first time you beat it, and far likelier than anywhere else
   play     how to use it, in one line. Shown on its card
   cursed   can't be taken off until a Safe Room keeper lifts the curse
   fleeting turns to dust when it's taken off
   The rest (slot, power, moves, model, main, icon, wear) is as in items.js.
   bone     for the `extra` slot: what it hangs on (hips, spine, head, leg.L …)
   ===================================================================== */
const weapons = {
  scavenger_crossbow: {
    name: 'Repeating Crossbow of the Scavenger Mother', from: 'books', tier: 'legendary', effects: ['buffet', 'heavy'], find: { floor: 3, boss: 'big_wheels_beryl' },
    power: 6.2, stats: { dexterity: 2, strength: 1 }, model: 'crossbow', ammo: 'bolt', main: '#7a4a8a', icon: 'spear', hold: [[0, 0, .02], [1.35, 0, 0], .62], swing: 'throw',
    about: 'She raised forty children and never once ran out of anything.', play: 'Moves with many hits get the most out of it.',
    moves: [
      { id: 'bolt', name: 'Bolt', hurts: 1.05, ring: .88, rest: 0, crit: .15, about: 'There’s always another one' },
      { id: 'auto', name: 'Dinner Time', hurts: .42, hits: 6, ring: .8, rest: 2, about: 'Six. She’s counted' },
      { id: 'scold', name: 'Come Here', hurts: 1.6, ring: .86, rest: 3, stun: .6, about: 'Often stuns. You know the voice' },
    ],
  },
  big_magnet: {
    name: 'Big Kitchen Magnet', from: 'ours', tier: 'gold', effects: ['cutlery', 'magnetic'], find: { floor: 1, boss: 'fly_tipper' },
    power: 6.5, stats: { strength: 1 }, model: 'magnet_mace', main: '#d8323c', icon: 'maul', hold: [[0, 0, 0], [.95, 0, .3], .72], swing: 'overhead',
    about: 'It came with one spoon. Word got around.', play: 'Swing often. Every swing might bring the whole drawer.',
    moves: [
      { id: 'attract', name: 'Attraction', hurts: 1.05, ring: 1, rest: 0, about: 'They’re drawn to you. At speed' },
      { id: 'drawer', name: 'Top Drawer', hurts: .55, hits: 4, ring: .86, rest: 2, about: 'Knives, forks, spoons, that other thing' },
      { id: 'repel', name: 'Other Way Round', hurts: 1.3, ring: .92, rest: 3, guard: .75, about: 'Pushes the next hit away' },
    ],
  },
  narrators_megaphone: {
    name: 'The Narrator’s Megaphone', from: 'ours', tier: 'gold', effects: ['spoilers', 'narrated'], find: { floor: 2, boss: 'the_upline' },
    power: 5.5, stats: { charisma: 2 }, model: 'megaphone', main: '#ffb71a', icon: 'sound', hold: [[0, .02, .02], [0, 0, 0], .62], swing: 'punch',
    about: '“The crawler picked up the megaphone,” it said, before you had.', play: 'Everything knows you’re coming, so be good at dodging the first swing.',
    moves: [
      { id: 'aloud', name: 'Read Aloud', hurts: 1, ring: .95, rest: 0, crit: .1, about: 'With gestures' },
      { id: 'twist', name: 'Plot Twist', hurts: 1.9, ring: .82, rest: 2, stun: .3, about: 'Nobody saw it coming. It said so' },
      { id: 'cliff', name: 'Cliffhanger', hurts: 1.1, ring: .9, rest: 3, stun: .9, about: 'It loses a turn, waiting to hear the rest' },
    ],
  },
};
const armour = {
  /* ================= from the books ================= */
  sepsis_crown: { name: 'Crown of the Sepsis Whore', slot: 'head', garment: 'crown', from: 'books', tier: 'legendary', effects: ['sepsis', 'impression', 'heir'], fleeting: true, find: { floor: 1, boss: 'boar_ball' }, armour: 3.5, stats: { intelligence: 2 }, model: 'sepsis_crown', main: '#c81e3a', wear: [[0, .05, 0], [0, 0, 0], .46], icon: 'crown', about: 'It fits perfectly. It fits everybody perfectly. That should worry you.', play: 'Many small hits spread sepsis faster than one big one.' },
  splatter_skunk: { name: 'Toe Ring of the Splatter Skunk', slot: 'extra', garment: 'ring', bone: 'toeL', from: 'books', tier: 'gold', effects: ['skunk'], find: { floor: 1 }, armour: .6, stats: { strength: 2 }, model: 'toe_ring', main: '#4a4a5a', wear: [[0, .02, .04], [0, 0, 0], .2], icon: 'foot', about: 'You can’t see it under the shoe. You can’t stop thinking about it either.', play: 'Open with your biggest move.' },
  riot_kneepads: { name: 'Spiked Kneepads of the Shade Gnoll Riot Forces', slot: 'legs', garment: 'pads', on: 'shin', from: 'books', tier: 'gold', effects: ['hedgehog'], find: { floor: 1, boss: 'personal_trainer' }, armour: 3, stats: { constitution: 1 }, model: 'kneepad', main: '#4a3a78', wear: [[0, -.1, 0], [0, 0, 0], .62], icon: 'claws', about: 'For kneeling on things that will regret it.', play: 'Guard less. Let it come to you.' },
  slate_butterfly: { name: 'Talisman of the Slate Butterfly', slot: 'extra', garment: 'charm', bone: 'chest', from: 'books', tier: 'gold', effects: ['butterfly'], find: { floor: 1 }, armour: .6, stats: { intelligence: 1 }, model: 'butterfly', main: '#7a8fb8', wear: [[.1, .14, .2], [0, 0, 0], .3], icon: 'feather', about: 'Made of roof tile. Flutters anyway.', play: 'For spells and light feet.' },
  bigboi_boxers: { name: 'BigBoi Boxers', slot: 'extra', garment: 'shorts', bone: 'hips', from: 'books', tier: 'platinum', effects: ['shell', 'freeballing'], find: { floor: 2, boss: 'the_upline' }, armour: 1, stats: { constitution: 2, dexterity: 1, intelligence: 1 }, model: 'boxers', main: '#ff5a8a', wear: [[0, .04, 0], [0, 0, 0], .74], icon: 'heart', about: 'Little hearts all over. There’s a lot of love in there.', play: 'Take off your armor and your cape. Yes. Really.' },
  fallen_oak: { name: 'Anklet of the Fallen Oak', slot: 'extra', garment: 'anklet', bone: 'shinR', from: 'books', tier: 'silver', effects: ['double'], find: { floor: 2 }, armour: .6, stats: { dexterity: 1, constitution: 1 }, model: 'anklet', main: '#6a8a3a', wear: [[0, -.4, 0], [0, 0, 0], .44], icon: 'twins', about: 'If it falls and you hear it twice, that’s this.', play: 'Good with one big hit: the second comes free.' },
  quiet_slippers: { name: 'Quiet Slippers', slot: 'legs', garment: 'slippers', from: 'books', tier: 'bronze', effects: ['slippers'], find: { floor: 3 }, armour: 1.6, stats: { dexterity: 1 }, model: 'slipper', main: '#8a7ad0', icon: 'foot', about: 'Fluffy. Deadly quiet. Mostly fluffy.', play: 'Sneak, get close, hit first.' },
  divine_suffering: { name: 'Night Wyrm’s Ring of Divine Suffering', slot: 'extra', garment: 'ring', bone: 'handL', from: 'books', tier: 'legendary', effects: ['marked', 'suffering'], find: { floor: 3 }, armour: .6, stats: { strength: 1, constitution: 1, dexterity: 1, intelligence: 1, charisma: 1 }, model: 'toe_ring', main: '#6a2a8a', wear: [[.02, -.1, .02], [0, 0, 0], .27], icon: 'skull', about: 'It will make you enormous or it will make you late. As in “the late”.', play: 'Win in a row, and never start a fight half healed.' },
  gorgo_belt: { name: 'Gorgo’s Championship Wrestling Belt', slot: 'extra', garment: 'belt', bone: 'belt', from: 'books', tier: 'platinum', effects: ['gorgo'], find: { floor: 3, boss: 'big_wheels_beryl' }, armour: 1.2, stats: { strength: 1, constitution: 1 }, model: 'belt', main: '#3a2a4a', wear: [[0, 0, 0], [0, 0, 0], .76], icon: 'plate', about: 'Undefeated. Unwashed.', play: 'Pick the first move with care. It’s the one that counts.' },
  prism_goggles: { name: 'Prism Iris Goggles', slot: 'head', garment: 'goggles', from: 'books', tier: 'platinum', effects: ['prism'], find: { floor: 3 }, armour: 3, stats: { intelligence: 1 }, model: 'goggles', main: '#23e5e8', wear: [[0, -.17, .11], [0, 0, 0], .34], icon: 'eye', about: 'You can see lies, heat, and what everybody had for lunch.', play: 'Against anything that fakes its swings.' },
  haute_necklace: { name: 'Necklace of the Haute Bourgeoisie', slot: 'extra', garment: 'necklace', bone: 'chest', from: 'books', tier: 'platinum', effects: ['talon', 'stipend'], find: { floor: 3, boss: 'dead_end' }, armour: .6, stats: { dexterity: 2 }, model: 'necklace', main: '#3a7ae0', wear: [[0, .24, .06], [.1, 0, 0], .62], icon: 'coin', about: 'A small sapphire, a small town, and a small amount of tax.', play: 'Gives you a fourth move in every fight.' },
  mana_genita: { name: 'Tiara of Mana Genita', slot: 'head', garment: 'tiara', from: 'books', tier: 'gold', effects: ['worshipped'], find: { floor: 3 }, armour: 2.6, stats: { intelligence: 2 }, model: 'tiara', main: '#b06aff', wear: [[0, .05, 0], [-.1, 0, 0], .44], icon: 'crown', about: 'She has worshippers. They now also have you.', play: 'For finding things, and being admired by them.' },
  peach_buckler: { name: 'Auto Buckler of the Peach Pit', slot: 'hands', garment: 'shield', arm: 'L', from: 'books', tier: 'silver', effects: ['shatter'], find: { floor: 3 }, armour: 4, stats: { constitution: 1 }, model: 'buckler', main: '#ffb08a', icon: 'shield', about: 'Springs out when you shake your wrist. Think carefully about how that looks.', play: 'Now and then the other side drops everything.' },

  /* ================= ours ================= */
  squeakers: { name: 'The Squeakers', slot: 'legs', garment: 'boots', from: 'ours', tier: 'gold', effects: ['bait', 'squeaky'], find: { floor: 1, boss: 'gaffer_sprocket' }, armour: 2.4, stats: { dexterity: 1 }, model: 'boot', main: '#ffd21a', icon: 'foot', about: 'Rubber duck technology, applied to the wrong end.', play: 'Stroll about, let them come running, then hit them for it.' },
  personal_weather: { name: 'Personal Weather', slot: 'head', garment: 'hat', from: 'ours', tier: 'gold', effects: ['weather', 'stormy'], find: { floor: 1, boss: 'boar_ball' }, armour: 3, stats: { intelligence: 1 }, model: 'rain_hat', main: '#ffc42e', wear: [[0, .09, 0], [0, 0, 0], .45], icon: 'bolt', about: 'Partly cloudy, with a hundred percent chance of you.', play: 'Leave the dynamite at home, and make fights last.' },
  henhouse_cloak: { name: 'Henhouse Cloak', slot: 'back', garment: 'cloak', from: 'ours', tier: 'gold', effects: ['flock', 'henpecked'], find: { floor: 1, boss: 'fly_tipper' }, armour: 3.6, stats: { charisma: 1 }, model: 'feather_cloak', main: '#fff2dc', icon: 'feather', about: 'You didn’t pick them. They picked you. They’re picking at you now.', play: 'Stun, guard, stall: the chickens work while you don’t.' },
  thinkers_dome: { name: 'The Thinker’s Dome', slot: 'head', garment: 'helmet', from: 'ours', tier: 'gold', effects: ['dome', 'big_headed'], find: { floor: 1, boss: 'personal_trainer' }, armour: 2, stats: { intelligence: 2 }, model: 'think_dome', main: '#8ff0e0', wear: [[0, .08, 0], [0, 0, 0], .46], icon: 'spark', about: 'Every thought you have in it is bigger. So is everything else up there.', play: 'Spells first, or it’s only a big head.' },
  moonwalkers: { name: 'Moonwalkers', slot: 'legs', garment: 'shoes', from: 'ours', tier: 'gold', effects: ['moonwalk', 'backwards'], find: { floor: 2, boss: 'gerbil_wheel' }, armour: 2.2, stats: { dexterity: 2 }, model: 'dance_shoe', main: '#1a1626', icon: 'swap', about: 'Forwards is a habit. You can break it.', play: 'Dodge perfectly, hit back harder. Read the buttons before you press.' },
  sorry_mitts: { name: 'Mitts of Excessive Apology', slot: 'hands', garment: 'mitts', from: 'ours', tier: 'gold', effects: ['grovel', 'sorry'], find: { floor: 1, boss: 'rent_collector' }, armour: 2.2, stats: { strength: 1 }, model: 'oven_mitt', main: '#8ac8ff', icon: 'mitts', about: 'It starts with “sorry”. It doesn’t end with it.', play: 'Start with something small. Save the big one for turn six.' },
  hiccup_tankard: { name: 'The Bottomless Hiccup', slot: 'extra', garment: 'charm', bone: 'belt', from: 'ours', tier: 'gold', effects: ['hiccup_hit', 'hiccupy'], find: { floor: 2, boss: 'gerbil_wheel' }, armour: .6, stats: { constitution: 1 }, model: 'tankard', main: '#d89a4a', wear: [[.27, -.08, .06], [0, 0, 0], .34], icon: 'potion', about: 'Never empty. Neither are you. Hic.', play: 'Three moves, no plan. The wrong one hits twice as hard.' },
  glitterball_vest: { name: 'Glitterball Vest', slot: 'body', garment: 'vest', from: 'ours', tier: 'gold', effects: ['glitter', 'dazzling'], find: { floor: 1, boss: 'gaffer_sprocket' }, armour: 4.2, stats: { charisma: 2 }, model: 'mirror_vest', main: '#e6ecff', icon: 'star', about: 'Four hundred tiny mirrors, and every one of them is looking at you.', play: 'For an audience. Don’t even think about sneaking.' },
  helium_plate: { name: 'Helium Breastplate', slot: 'body', garment: 'plate', from: 'ours', tier: 'gold', effects: ['helium', 'floaty'], find: { floor: 2, boss: 'the_upline' }, armour: 4, stats: { dexterity: 1 }, model: 'balloon_plate', main: '#ff5ac8', icon: 'feather', about: 'Light armor. Lighter than you’d like.', play: 'Throw things. From up here it’s barely even aiming.' },
  nap_cap: { name: 'Cap of Nine Naps', slot: 'head', garment: 'hat', from: 'ours', tier: 'gold', effects: ['naps', 'dozy'], find: { floor: 1, boss: 'fly_tipper' }, armour: 2.6, stats: { constitution: 2 }, model: 'nap_cap', main: '#5a6ae0', wear: [[0, .08, 0], [0, 0, 0], .46], icon: 'bed', about: 'Eight of them were lovely.', play: 'For long fights and people who can afford to lose a turn.' },
  this_way_up: { name: 'This Way Up', slot: 'body', garment: 'box', from: 'ours', tier: 'gold', effects: ['handle', 'fragile'], find: { floor: 1, boss: 'rent_collector' }, armour: 3, stats: { strength: 1 }, model: 'parcel', main: '#c89a5a', icon: 'box', about: 'A cardboard box. Contents: you. Handle with care, or don’t, see if I mind.', play: 'Hit first, hit hard, don’t get hit.' },
  bad_luck_collar: { name: 'Somebody Else’s Cat', slot: 'extra', garment: 'collar', bone: 'neck', from: 'ours', tier: 'silver', effects: ['bad_luck', 'jinxed'], find: { floor: 1 }, armour: .6, stats: { dexterity: 1 }, model: 'cat_collar', main: '#1a1626', wear: [[0, -.02, .01], [.1, 0, 0], .52], icon: 'cat', about: 'A collar with a bell on it. The cat won’t wear it. The cat says you wear it.', play: 'Watch the ring, not the swing. Your hits go wild as well.' },
  growth_amulet: { name: 'Amulet of the Growth Spurt', slot: 'extra', garment: 'necklace', bone: 'chest', from: 'ours', tier: 'gold', effects: ['growth', 'target'], find: { floor: 2, boss: 'dead_end' }, armour: .6, stats: { strength: 1 }, model: 'necklace', main: '#4ac83a', wear: [[0, .24, .06], [.1, 0, 0], .62], icon: 'up', about: 'You’ll grow into it. Then out of it. Then through the ceiling.', play: 'Don’t rest while you’re winning. Do rest before you can’t fit in the door.' },
  shrinking_violets: { name: 'Shrinking Violets', slot: 'legs', garment: 'slippers', from: 'ours', tier: 'gold', effects: ['tiptoe', 'shrunken'], find: { floor: 2, boss: 'gerbil_wheel' }, armour: 1.8, stats: { dexterity: 1 }, model: 'slipper', main: '#9a5ae0', icon: 'foot', about: 'Small shoes, for a small person. That’s you, in about a second.', play: 'Sneak up on things, and bite an ankle.' },
  toothy_purse: { name: 'Purse With Teeth', slot: 'extra', garment: 'bag', bone: 'belt', from: 'ours', tier: 'gold', effects: ['greed', 'bleeding'], find: { floor: 1, boss: 'rent_collector' }, armour: .6, stats: { charisma: 1 }, model: 'purse', main: '#8a2c3a', wear: [[-.27, -.1, .08], [0, 0, 0], .4], icon: 'coin', about: 'It keeps your money safe. It would like a finger. Just the one.', play: 'Rich and short on blood: keep fights quick.' },
  blast_apron: { name: 'Apron of Acceptable Losses', slot: 'body', garment: 'vest', from: 'ours', tier: 'gold', effects: ['blaster', 'sooty'], find: { floor: 1, boss: 'gaffer_sprocket' }, armour: 3.8, stats: { intelligence: 1 }, model: 'duct_tape_vest', main: '#5a4a5a', icon: 'bomb', about: 'Fireproof on the inside. That’s the side they tested.', play: 'Only with something that goes bang.' },
  hurt_feelings: { name: 'Shield of Hurt Feelings', slot: 'hands', garment: 'shield', arm: 'L', from: 'ours', tier: 'gold', effects: ['grievance', 'stubborn'], find: { floor: 1, boss: 'fly_tipper' }, armour: 4.4, stats: { constitution: 1 }, model: 'buckler', main: '#ff7ab0', icon: 'shield', about: 'It remembers everything anybody ever did to you. It keeps a list.', play: 'Miss a few dodges on purpose, then hand over the bill.' },
  mirror_mirror: { name: 'I Know You Are But What Am I', slot: 'hands', garment: 'shield', arm: 'L', from: 'ours', tier: 'gold', effects: ['mirror', 'stubborn'], find: { floor: 2, boss: 'dead_end' }, armour: 4.6, stats: { constitution: 2 }, model: 'buckler', main: '#cfe6ff', icon: 'shield', about: 'A shield and a childhood argument.', play: 'Lots of health, no dodging. Let them hit themselves.' },
  empty_gloves: { name: 'Nothing Up My Sleeve', slot: 'hands', garment: 'gloves', from: 'ours', tier: 'gold', effects: ['empty_hands'], find: { floor: 2, boss: 'the_upline' }, armour: 2.2, stats: { strength: 1 }, model: 'fingerless_gloves', main: '#ff7a2a', icon: 'fist', about: 'Very good gloves for not holding anything.', play: 'Put the weapon away. All of it. The other one too.' },
  runners_bib: { name: 'Last Place Bib', slot: 'back', garment: 'bib', from: 'ours', tier: 'silver', effects: ['grudge', 'coward'], find: { floor: 1, boss: 'personal_trainer' }, armour: 2.6, stats: { dexterity: 1 }, model: 'race_bib', main: '#fff2dc', icon: 'run', about: 'Number zero. You’ve earned it, over and over.', play: 'Hit, run, and come back with interest.' },
  office_party_hat: { name: 'Hat of the Office Party', slot: 'head', garment: 'hat', from: 'ours', tier: 'gold', cursed: true, effects: ['party', 'confetti'], find: { floor: 1 }, armour: 2.4, stats: { charisma: 1 }, model: 'party_hat', main: '#ff2b84', wear: [[0, .13, .02], [0, 0, 0], .38], icon: 'star', about: 'The elastic goes under your chin. The elastic has decided to stay there.', play: 'Great fun. You’ll want a keeper before you want a promotion.' },
};
for (const l of [weapons, armour]) for (const d of Object.values(l)) d.unique = true;
export default { weapons, armour };
