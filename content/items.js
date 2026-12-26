/* =====================================================================
   ITEMS                                       guide: docs/ADD-LOOT.md
   weapons: `power` is for level 1, Bronze; tiers and levels multiply it. It should tell the truth: 5 is a plain
     weapon, 5.5 a Silver kind, 6.25 a Gold kind, 7 a Platinum kind. The moves make a weapon feel different, not
     better: after a change, node tools/balance_items.mjs says how good each one really is.
     moves: three per weapon. hurts (1 = your power), hits, ring = seconds the
     ring takes (shorter is harder), rest = turns before you can use it again,
     and optional extras: crit (chance of double), stun (chance it loses a
     turn), guard (share taken off the next hit), heal, cost (shares of your
     health).
     swing: punch, overhead, thrust or throw. ammo = the model that flies when
     it throws something other than itself (a slingshot's pebble). boom: true
     makes that land with a bang.
     hold: [[x, y, z], [turn x, y, z], size] in the hand, if it sits badly.
   armour: `slot` is head, body, back, hands, legs or extra (rings, belts, badges);
     `armour` works like power.
   garment: what kind of clothing it is, so the hero knows what it replaces: helmet hat
     crown tiara goggles · plate vest jacket shirt box · cape cloak pack bib · gloves mitts
     gauntlet shield · boots shoes slippers pads · belt necklace collar ring anklet shorts
     bag charm. on: 'foot' or 'shin' = where legs gear sits.
   effects: magic every one of these has, from content/effects.js. What a box can
     roll on top is in content/rolls.js, and one of a kind gear in content/uniques.js.
     wear: the same three numbers as hold, for where it sits.
     arm: 'L' = one arm only (a shield). bone: what an `extra` hangs on (hips, neck,
     head, handL, shinR ... the list is BONES in js/view/moves.js).
     (hold is measured from the middle of the right fist, wear from the head,
     breastbone, shoulder blades, wrist or forearm, shin, or its bone. What happens without them
     is at HOLD and SPOT in js/view/hero.js.)
   stats: what a weapon or armour adds to your stats, at Bronze: { strength: 1 }.
     Higher tiers multiply it (docs/STATS.md).
   snacks: food and drink, used from the bag or in a fight. Any of:
     heals, stamina, mana   share of the bar it gives back (.4 = 40%)
     boost                  { minutes: 10, stats: { strength: 3 } }, wears off
     chance: how often each one comes up in a box of that tier.
     Leave chance out and set `shop: true` for something only a shop has.
   Where it turns up (weapons and armour, both optional):
     floor: 2          not in boxes before Floor 2
     tier: 'gold'      only ever comes out at this tier or higher. Without it: Bronze.
                       Plain things are Bronze, handy or slightly magic ones Silver, the
                       books' enchanted pieces Gold, and what they only gave in a Platinum
                       Box is Platinum. The whole list: docs/LOOT-ODDS.md
   `model` is a file in models/props (recipes: tools/models/gear.py), `main`
   its colour. The metal parts take the colour of the tier.
   Never rename or delete an id: somebody may have one in their bag.
   ===================================================================== */
import UNIQUES from './uniques.js';
const ITEMS = {
  weapons: {
    bare_hands: {
      name: 'Bare hands', power: 0, always: true, icon: 'fist', swing: 'punch',
      about: 'Came with the body.',
      moves: [
        { id: 'jab', name: 'Jab', hurts: 1, ring: 1.0, rest: 0, about: 'Quick and rude' },
        { id: 'haymaker', name: 'Haymaker', hurts: 1.8, ring: .78, rest: 2, about: 'You will hear it coming. So will they' },
        { id: 'headbutt', name: 'Headbutt', hurts: 1.5, ring: .95, rest: 1, cost: .05, stun: .35, about: 'May stun. Costs you a little' },
      ],
    },
    kerbstone_maul: {
      name: 'Kerbstone Maul', power: 5.5, model: 'kerbstone_maul', icon: 'maul', swing: 'overhead',
      about: 'Council property. The council is no longer asking.',
      moves: [
        { id: 'swing', name: 'Swing', hurts: 1.25, ring: 1.1, rest: 0, about: 'Slow, heavy, honest' },
        { id: 'kerb', name: 'Kerb Appeal', hurts: 2.35, ring: .8, rest: 3, about: 'All of it, at once' },
        { id: 'paving', name: 'Loose Paving', hurts: .95, ring: 1.0, rest: 3, stun: .85, about: 'Nearly always stuns' },
      ],
    },
    railing_spear: {
      name: 'Railing Spear', power: 5, model: 'railing_spear', icon: 'spear', swing: 'thrust',
      about: 'Used to keep people out of a garden. Still does.',
      moves: [
        { id: 'thrust', name: 'Thrust', hurts: 1, ring: .95, rest: 0, crit: .2, about: 'Sometimes hits twice as hard' },
        { id: 'doublepoke', name: 'Double Poke', hurts: .75, hits: 2, ring: .85, rest: 1, crit: .15, about: 'Two for one' },
        { id: 'keepoff', name: 'Keep Off', hurts: 1.05, ring: .9, rest: 3, guard: .8, about: 'Holds the next hit away' },
      ],
    },
    bin_lid_discus: {
      name: 'Bin-Lid Discus', power: 4.75, model: 'bin_lid_discus', icon: 'discus', swing: 'throw',
      about: 'It comes back. Nobody knows why. Do not ask it.',
      moves: [
        { id: 'fling', name: 'Fling', hurts: 1.35, ring: .95, rest: 0, guard: .2, about: 'And a little cover on the way back' },
        { id: 'ricochet', name: 'Ricochet', hurts: .8, hits: 3, ring: .8, rest: 2, about: 'Three walls, three hits' },
        { id: 'lid', name: 'Lid Down', hurts: .64, ring: 1.0, rest: 2, guard: .9, heal: .1, about: 'Hide behind it, catch your breath' },
      ],
    },
    goblin_club: {
      name: 'Goblin Club', power: 5, model: 'goblin_club', icon: 'club', swing: 'overhead',
      about: 'A stick with a pineapple on it. Goblins consider this finished technology.',
      moves: [
        { id: 'bonk', name: 'Bonk', hurts: 1.05, ring: 1.0, rest: 0, about: 'The classic' },
        { id: 'juice', name: 'Fresh Juice', hurts: .85, hits: 2, ring: .88, rest: 1, crit: .15, about: 'Two bonks. Mind your eyes' },
        { id: 'fruit', name: 'Low-Hanging Fruit', hurts: 1.95, ring: .82, rest: 3, about: 'Straight to the shins' },
      ],
    },
    toad_cudgel: {
      name: 'Toad Cudgel', power: 5, stats: { constitution: 1 }, model: 'toad_cudgel', icon: 'club', swing: 'overhead',
      about: 'The toad is not decoration. The toad has opinions.',
      moves: [
        { id: 'croak', name: 'Croak', hurts: 1.1, ring: 1.05, rest: 0, stun: .15, about: 'Now and then it stuns' },
        { id: 'wart', name: 'Wart Transfer', hurts: 1.45, ring: .92, rest: 2, stun: .5, about: 'They will be distracted' },
        { id: 'leap', name: 'Leap Year', hurts: 2.25, ring: .8, rest: 3, about: 'The toad does most of the work' },
      ],
    },
    fire_poker: {
      name: 'Fire Poker', power: 5, stats: { intelligence: 1 }, model: 'fire_poker', icon: 'poker', swing: 'thrust',
      about: 'Still hot. It has been in a box for a week. Do not think about it.',
      moves: [
        { id: 'prod', name: 'Prod', hurts: 1, ring: .95, rest: 0, crit: .15, about: 'A warm welcome' },
        { id: 'stoke', name: 'Stoke', hurts: .62, hits: 3, ring: .85, rest: 2, crit: .1, about: 'Three quick ones in the embers' },
        { id: 'brand', name: 'Brand Recognition', hurts: 2.05, ring: .8, rest: 3, stun: .25, about: 'Leaves a mark. The mark is a logo' },
      ],
    },
    chain_knuckles: {
      name: 'Chain-Wrapped Knuckles', power: 5, model: 'chain_knuckles', icon: 'fist', swing: 'punch',
      about: 'A bicycle chain round your fist. Somewhere, a bicycle is having a bad day.',
      hold: [[0, .02, .01], [0, 0, -.3], .8],
      moves: [
        { id: 'onetwo', name: 'One, Two', hurts: .58, hits: 2, ring: .95, rest: 0, about: 'It only counts if you do both' },
        { id: 'gears', name: 'Change Gear', hurts: .46, hits: 4, ring: .82, rest: 2, about: 'Four punches, uphill' },
        { id: 'offchain', name: 'Off the Chain', hurts: 2.15, ring: .78, rest: 3, crit: .2, about: 'You have been waiting to say that' },
      ],
    },
    shuriken_of_bloodlust: {
      effects: ['bloodlust'], name: 'Shuriken of Bloodlust', power: 6.25, stats: { dexterity: 1 }, model: 'shuriken', icon: 'star', swing: 'throw', tier: 'gold',
      about: 'It hums when you’re near a fight. It hums at weddings.',
      hold: [[0, 0, .05], [.2, -.5, 0], .62],
      moves: [
        { id: 'whirr', name: 'Whirr', hurts: .91, ring: .92, rest: 0, crit: .25, about: 'Often hits twice as hard' },
        { id: 'sip', name: 'A Little Sip', hurts: .82, ring: .92, rest: 2, heal: .16, about: 'Gives you some of what it takes' },
        { id: 'frenzy', name: 'Feeding Time', hurts: .5, hits: 4, ring: .78, rest: 3, crit: .25, about: 'Four passes. It is having a lovely time' },
      ],
    },
    slingshot: {
      name: 'Slingshot', power: 4.75, stats: { dexterity: 1 }, model: 'slingshot', ammo: 'pebble', icon: 'sling', swing: 'throw',
      about: 'A branch, an inner tube and a grudge. The oldest upgrade in the book.',
      moves: [
        { id: 'ping', name: 'Ping', hurts: 1.1, ring: .9, rest: 0, crit: .2, about: 'Right between the eyes, however many' },
        { id: 'handful', name: 'Handful', hurts: .52, hits: 4, ring: .85, rest: 2, about: 'Four pebbles, no plan' },
        { id: 'funnybone', name: 'Funny Bone', hurts: 1.25, ring: .85, rest: 3, stun: .8, about: 'Nearly always stuns. Not funny' },
      ],
    },
    goblin_dynamite: {
      name: 'Goblin Dynamite', power: 5.5, model: 'goblin_dynamite', ammo: 'dynamite_stick', boom: true, icon: 'bomb', swing: 'throw', tier: 'silver',
      about: 'Three sticks and an alarm clock. The clock is just so it feels like a plan.',
      hold: [[0, -.04, .05], [.5, 0, 0], .68],
      moves: [
        { id: 'lob', name: 'Lob', hurts: 1.1, ring: .95, rest: 0, about: 'Light it, throw it, stand like you meant it' },
        { id: 'shortfuse', name: 'Short Fuse', hurts: 3.05, ring: .72, rest: 3, cost: .08, about: 'Enormous. Some of it is yours' },
        { id: 'snooze', name: 'Snooze Button', hurts: 1.25, ring: .9, rest: 3, stun: .85, about: 'Nine more minutes' },
      ],
    },
    jug_o_boom: {
      name: 'Jug O’ Boom', power: 5.5, model: 'jug_o_boom', ammo: 'jug_o_boom', boom: true, icon: 'jug', swing: 'throw', tier: 'silver',
      about: 'Homemade. The recipe is just the word “more”.',
      hold: [[-.02, -.16, .05], [.2, 0, 0], .62],
      moves: [
        { id: 'splash', name: 'Splash', hurts: 1.2, ring: .95, rest: 0, about: 'It gets everywhere' },
        { id: 'boom', name: 'The Boom Part', hurts: 3, ring: .74, rest: 3, about: 'As advertised' },
        { id: 'swig', name: 'Have a Swig', hurts: .36, ring: .95, rest: 3, heal: .22, about: 'Heals you. We are not doctors' },
      ],
    },
    war_gauntlet: { garment: 'gauntlet',
      effects: ['iron_punch'], name: 'War Gauntlet', power: 6.25, stats: { strength: 1 }, model: 'war_gauntlet', icon: 'gauntlet', swing: 'punch', tier: 'gold',
      about: 'One glove. The other one is out there, winning without you.',
      hold: [[0, .1, 0], [3.14, 0, .55], .62],
      moves: [
        { id: 'knock', name: 'Knock Knock', hurts: .87, ring: .95, rest: 0, about: 'Who’s there? You. You’re there' },
        { id: 'gate', name: 'Gatecrash', hurts: 1.23, ring: .88, rest: 2, guard: .5, about: 'Hits hard and holds the next one off' },
        { id: 'wrecking', name: 'Planning Permission', hurts: 2, ring: .74, rest: 3, stun: .3, about: 'Denied' },
      ],
    },
    shade_gnoll_baton: {
      name: 'Shade Gnoll Telescoping Baton', power: 7, model: 'gnoll_baton', icon: 'poker', swing: 'overhead', tier: 'platinum',
      about: 'It goes shink. Honestly, that’s most of the appeal.',
      moves: [
        { id: 'shink', name: 'Shink', hurts: .95, ring: .95, rest: 0, stun: .12, about: 'Say it with me' },
        { id: 'disperse', name: 'Please Disperse', hurts: .7, hits: 3, ring: .82, rest: 2, stun: .15, about: 'Three times, politely' },
        { id: 'shock', name: 'Community Outreach', hurts: 1.35, ring: .85, rest: 3, stun: .95, about: 'It will lose a turn' },
      ],
    },
    wet_floor_sword: {
      name: 'Wet Floor Broadsword', power: 5.25, model: 'wet_floor_sign', icon: 'sign', swing: 'overhead',
      about: 'A warning, technically. They can’t say you didn’t warn them.',
      moves: [
        { id: 'caution', name: 'Caution', hurts: 1.2, ring: 1.0, rest: 0, about: 'Flat side first' },
        { id: 'slip', name: 'Slip Hazard', hurts: 1.2, ring: .92, rest: 2, stun: .7, about: 'Down it goes. Usually stuns' },
        { id: 'mop', name: 'Mopping Up', hurts: 2.3, ring: .8, rest: 3, about: 'Clean-up on this aisle' },
      ],
    },
    trolley_flail: {
      name: 'Trolley Wheel Flail', power: 5.25, model: 'trolley_flail', icon: 'flail', swing: 'overhead',
      about: 'The wobbly one, put to use at last. It still pulls to the left.',
      moves: [
        { id: 'wobble', name: 'Wobble', hurts: 1, ring: .92, rest: 0, crit: .15, about: 'Hard to aim, hard to dodge' },
        { id: 'roundabout', name: 'Roundabout', hurts: .68, hits: 3, ring: .82, rest: 2, about: 'Third exit' },
        { id: 'checkout', name: 'Express Checkout', hurts: 2.2, ring: .78, rest: 3, about: 'Ten items or fewer. This is one' },
      ],
    },
    parking_meter_mace: {
      name: 'Parking Meter Mace', power: 5.75, model: 'parking_mace', icon: 'maul', swing: 'overhead', tier: 'silver',
      about: 'It still wants coins. It will take other things.',
      moves: [
        { id: 'ticket', name: 'Ticket', hurts: 1.1, ring: 1.02, rest: 0, about: 'Non-negotiable' },
        { id: 'expired', name: 'Expired', hurts: 2.45, ring: .78, rest: 3, about: 'Their time is up' },
        { id: 'refund', name: 'Coin Return', hurts: 1, ring: .92, rest: 3, heal: .15, about: 'Gives a little back' },
      ],
    },
    selfie_stick_of_reach: {
      name: 'Selfie Stick of Reach', power: 5.5, stats: { charisma: 1 }, model: 'selfie_stick', icon: 'spear', swing: 'thrust', tier: 'silver',
      about: 'Extends to two metres. Keeps danger at arm’s length and in frame.',
      moves: [
        { id: 'poke', name: 'Poke', hurts: 1.05, ring: .95, rest: 0, guard: .15, about: 'From over here' },
        { id: 'flash', name: 'Flash On', hurts: .8, ring: .95, rest: 3, stun: .9, about: 'Red eyes all round. Nearly always stuns' },
        { id: 'angle', name: 'My Good Side', hurts: 1.9, ring: .82, rest: 3, crit: .3, about: 'Sometimes hits twice as hard' },
      ],
    },
    hob_lobber: {
      name: 'Hob-Lobber', power: 5.75, stats: { intelligence: 1 }, model: 'hob_lobber', ammo: 'goo_ball', boom: true, icon: 'bomb', swing: 'throw', floor: 2, tier: 'silver',
      about: 'A pipe that launches whatever is inside it. Somebody is inside it.',
      hold: [[0, 0, .04], [.9, 0, .1], .74],
      moves: [
        { id: 'thunk', name: 'Thunk', hurts: 1, ring: .95, rest: 0, about: 'He says he likes it' },
        { id: 'cluster', name: 'Whole Family', hurts: .58, hits: 4, ring: .82, rest: 2, about: 'One after another. They’re very close' },
        { id: 'goo', name: 'Sticky Situation', hurts: 1.25, ring: .88, rest: 3, stun: .85, about: 'Glued down for a turn' },
      ],
    },
    xistera: {
      name: 'Xistera', power: 6.25, stats: { dexterity: 2 }, model: 'xistera', ammo: 'pebble', icon: 'scoop', swing: 'throw', floor: 2, tier: 'gold',
      about: 'A wicker scoop that throws things at frankly illegal speeds.',
      hold: [[0, 0, .02], [.7, 0, .1], .8],
      moves: [
        { id: 'serve', name: 'Serve', hurts: .87, ring: .82, rest: 0, crit: .3, about: 'Too fast to argue with' },
        { id: 'rally', name: 'Rally', hurts: .57, hits: 3, ring: .75, rest: 2, crit: .2, about: 'It keeps coming back' },
        { id: 'ace', name: 'Ace', hurts: 2.15, ring: .65, rest: 3, about: 'You’ll hear it afterwards' },
      ],
    },
  },
  armour: {
    cone_helm:   { name: 'Traffic Cone Helm', slot: 'head', garment: 'helmet', armour: 3, stats: { constitution: 1 }, model: 'cone_helm', main: '#ff7a2a', icon: 'helm', about: 'Visible from space, where most of your viewers are.' },
    stop_plate:  { name: 'Stop Sign Breastplate', slot: 'body', garment: 'plate', look: 'gear_stopplate', armour: 5, stats: { constitution: 1 }, model: 'stop_plate', main: '#d8323c', icon: 'plate', about: 'A clear message. Monsters mostly cannot read.' },
    duvet_cape:  { name: 'Duvet Cape', slot: 'back', garment: 'cape', look: 'gear_duvet', armour: 3, stats: { constitution: 1 }, model: 'duvet_cape', main: '#7a8fe0', icon: 'cape', about: 'Four and a half tog of raw power.' },
    oven_mitts:  { name: 'Battle Oven Mitts', slot: 'hands', garment: 'mitts', armour: 2.5, stats: { strength: 1 }, model: 'oven_mitt', main: '#e0566a', icon: 'mitts', about: 'Rated to 220 degrees and one Lampjaw.' },
    colander_helm: { name: 'Colander Helm', slot: 'head', garment: 'helmet', armour: 3, stats: { intelligence: 1 }, model: 'colander_helm', main: '#c9d6e8', icon: 'helm', about: 'Full of holes, like most plans. Comes with spaghetti.' },
    pigeon_hat:  { name: 'Occupied Hat', slot: 'head', garment: 'hat', armour: 3, stats: { charisma: 1 }, model: 'pigeon_hat', main: '#8c93b8', icon: 'bird', about: 'The pigeon came with it. The pigeon outranks you.' },
    knight_helm: { name: 'Tuskling Knight’s Helm', slot: 'head', garment: 'helmet', armour: 3.5, stats: { strength: 1 }, model: 'knight_helm', main: '#aab4cc', icon: 'helm', tier: 'silver', about: 'Made for a pig. Roomy round the nose.' },
    lampshade_crown: { name: 'Lampshade Crown', slot: 'head', garment: 'hat', armour: 3.25, stats: { charisma: 2 }, model: 'lampshade_crown', main: '#ff6a3a', icon: 'crown', tier: 'gold', about: 'Goblin royalty. Uses a screw-in bulb.' },
    trollskin_shirt: { effects: ['regrowth'], name: 'Trollskin Shirt of Pummeling', slot: 'body', garment: 'shirt', look: 'gear_hide', armour: 5.75, stats: { strength: 2 }, model: 'trollskin_shirt', main: '#5f9a4a', icon: 'plate', tier: 'gold', about: 'Mends its own holes. Itches in a way you can hear.' },
    duct_tape_vest: { name: 'Duct Tape Vest', slot: 'body', garment: 'vest', look: 'gear_tape', armour: 5, stats: { dexterity: 1 }, model: 'duct_tape_vest', main: '#aab4c8', icon: 'tape', about: 'Holds you together. Holds everything together.' },
    llama_gilet: { name: 'Bad Llama Gilet', slot: 'body', garment: 'jacket', look: 'gear_fleece', armour: 5.5, stats: { charisma: 1 }, model: 'llama_gilet', main: '#fff2dc', icon: 'plate', tier: 'silver', about: 'Still warm. Still judging you.' },
    nightgaunt_cloak: { effects: ['shadow'], name: 'Nightgaunt Cloak of Stoutness', slot: 'back', garment: 'cloak', look: 'gear_nightcloak', armour: 3.25, stats: { constitution: 2 }, model: 'nightgaunt_cloak', main: '#2c2350', icon: 'cape', tier: 'gold', about: 'You feel sturdier in it. It feels something too.' },
    bin_bag_cape: { name: 'Bin Bag Cape', slot: 'back', garment: 'cape', look: 'gear_binbag', armour: 3, stats: { charisma: 1 }, model: 'bin_bag_cape', main: '#2a2638', icon: 'cape', about: 'Ninety litres of drama, with a drawstring.' },
    dish_back:   { name: 'Satellite Dish of Warding', slot: 'back', garment: 'pack', armour: 3.5, stats: { intelligence: 1 }, model: 'dish_back', main: '#e6ecf6', icon: 'dish', tier: 'silver', about: 'Blocks arrows. Picks up a cooking show from Neptune.' },
    fingerless_gloves: { name: 'Fingerless Gloves', slot: 'hands', garment: 'gloves', armour: 2.5, stats: { dexterity: 1 }, model: 'fingerless_gloves', main: '#3a3048', icon: 'mitts', about: 'For lockpicking, or typing angrily in the cold.' },
    washing_gloves: { name: 'Washing-Up Gloves of Might', slot: 'hands', garment: 'gloves', look: 'gear_rubbers', armour: 3, stats: { strength: 1 }, model: 'washing_gloves', main: '#ffd21a', icon: 'mitts', tier: 'silver', about: 'Elbow length, for elbow jobs.' },
    gnoll_shield: { effects: ['hedgehog:.5'], name: 'Shade Gnoll Crowd Control Shield', slot: 'hands', garment: 'shield', arm: 'L', armour: 4, stats: { constitution: 1 }, model: 'gnoll_shield', main: '#4a3a78', icon: 'shield', tier: 'platinum', wear: [[.1, -.16, .03], [0, 1.25, .35], .6], about: 'For keeping crowds back. You’re the one with the shield now.' },
    /* legs */
    wellies:     { name: 'Rubber Boots', slot: 'legs', garment: 'boots', look: 'gear_wellies', armour: 2, stats: { constitution: 1 }, model: 'boot', main: '#3f9a4a', icon: 'foot', about: 'Waterproof. Bloodproof. Dignity gets in at the top.' },
    bath_slippers: { name: 'Hotel Slippers', slot: 'legs', garment: 'slippers', look: { shape: 'shoes_slippers', colours: ['main', '#7a8ac0', '#c8b890'] }, armour: 1.9, stats: { dexterity: 1 }, model: 'slipper', main: '#fff2dc', icon: 'foot', about: 'Property of a hotel that isn’t there any more.' },
    shin_pads:   { name: 'Goalkeeper’s Kneepads', slot: 'legs', garment: 'pads', on: 'shin', armour: 2.1, stats: { strength: 1 }, model: 'kneepad', main: '#23b8c8', wear: [[0, -.1, 0], [0, 0, 0], .62], icon: 'plate', about: 'Saved four penalties and one life. Not yours, yet.' },
    dance_shoes: { name: 'Ballroom Shoes', slot: 'legs', garment: 'shoes', look: 'gear_dressshoes', armour: 2, stats: { charisma: 1 }, model: 'dance_shoe', main: '#c81e3a', icon: 'foot', about: 'Second place, regional finals. They still talk about first.' },
    work_boots:  { name: 'Steel-Toe Boots', slot: 'legs', garment: 'boots', look: { shape: 'shoes_boots', colours: ['main', '#2a1a14', 'tier'] }, armour: 2.4, stats: { strength: 1 }, model: 'boot', main: '#8a5a34', icon: 'foot', tier: 'silver', about: 'For kicking things that weigh more than you.' },
    /* extras: rings, belts and whatever else you can hang on a person */
    key_ring:    { name: 'Ring of Somebody’s Keys', slot: 'extra', garment: 'charm', bone: 'belt', armour: .8, stats: { dexterity: 1 }, model: 'anklet', main: '#c9d6e8', wear: [[.26, -.12, .08], [1.4, 0, .3], .4], icon: 'key', about: 'Eleven keys. No doors. A real sense of responsibility.' },
    swimming_medal: { name: 'Swimming Medal', slot: 'extra', garment: 'necklace', bone: 'chest', armour: .8, stats: { constitution: 1 }, model: 'necklace', main: '#d8323c', wear: [[0, .24, .06], [.1, 0, 0], .62], icon: 'star', about: 'Twenty-five metres, 1998. Nobody can take that away.' },
    hip_pouch:   { name: 'Hip Pouch', slot: 'extra', garment: 'bag', look: { shape: 'waist_fanny', colours: ['main', '#ff2b84', '#ecff2e'] }, bone: 'belt', armour: .8, stats: { charisma: 1 }, model: 'purse', main: '#23e5e8', wear: [[0, -.03, .24], [0, 0, 0], .36], icon: 'bag', about: 'The fashion people said never again. The fashion people are gone.' },
    big_belt:    { name: 'Belt With a Big Buckle', slot: 'extra', garment: 'belt', bone: 'belt', armour: 1, stats: { strength: 1 }, model: 'belt', main: '#6a4428', wear: [[0, 0, 0], [0, 0, 0], .76], icon: 'plate', tier: 'silver', about: 'The buckle is bigger than the problem it solves.' },
    mood_ring:   { name: 'Mood Ring', slot: 'extra', garment: 'ring', bone: 'handR', armour: .8, stats: { intelligence: 1 }, model: 'toe_ring', main: '#4ac8a0', wear: [[-.02, -.1, .02], [0, 0, 0], .2], icon: 'spark', about: 'It’s gone black. It was sold as black. It’s fine.' },
  },
  snacks: {
    flat_cola:   { name: 'Flat Cola', heals: .4, icon: 'can', colour: '#d8433c', chance: { bronze: 5, silver: 4, gold: 2 }, about: 'Gives back 40% of your health and none of the fizz.' },
    crawler_biscuit: { name: 'Crawler Biscuit', heals: .25, icon: 'biscuit', colour: '#d8a860', chance: { bronze: 6, silver: 3, gold: 1 }, about: 'A quarter of your health. Tastes of cupboard.' },
    healing_potion: { name: 'Standard Healing Potion', heals: .7, icon: 'potion', colour: '#ff2b7c', chance: { bronze: 2.5, silver: 4, gold: 4 }, about: 'Gives back 70%. The “Standard” is doing a lot of work.' },
    mana_potion: { name: 'Mana Potion', mana: .7, icon: 'potion', colour: '#a467ff', chance: { bronze: 1.5, silver: 3, gold: 3 }, about: 'Gives back 70% of your mana. Your tongue stays purple till Thursday.', verb: 'Drink' },
    flapjack:    { name: 'Emergency Flapjack', heals: 1, icon: 'bar', colour: '#e0a040', chance: { bronze: .2, silver: 1, gold: 4 }, about: 'Full health. Found behind a radiator.' },
  },
  slots: { head: 'Head', body: 'Body', back: 'Back', hands: 'Hands', legs: 'Legs', extra: 'Extra' },
};
/* one of a kind things: content/uniques.js */
Object.assign(ITEMS.weapons, UNIQUES.weapons); Object.assign(ITEMS.armour, UNIQUES.armour);
export default ITEMS;
