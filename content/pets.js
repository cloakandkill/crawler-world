/* =====================================================================
   PETS                                                guide: docs/PETS.md
   Look at your changes in pets.html, without playing.

   From Floor 2 on, the first boss you beat on a floor drops a cage key.
   It opens one cage out of a few. What's inside is wild: feed it and win
   fights near it until it's yours. Then it fights beside you.

   cages     how you get one
   winning   how a wild one becomes yours
   levels    a pet has its own level, never above yours
   bond      hearts, 0 to 5. Each one makes it a bit stronger
   fights    how it fights, and what happens when it's knocked out
   things    what a Safe Room keeper sells for pets
   kinds     the pets themselves
   words     what the screens say

   A kind of pet:
     name, short   what it is · the name it starts with (players can change it)
     from          'books' or 'ours': where the idea comes from. Every look
                   and every line is our own
     model         a file in models/pets (made by tools/models/pets.py)
     size, colours how big next to other pets · body_c, belly, accent, eye.
                   `extra` is always the collar
     ink           its colour on the screens
     job           'biter' hits hard · 'guard' takes hits for you · 'helper'
                   does something else for you
     power, health 1 = as strong as a hero of its level with bare hands
     takes         how often a monster goes for the pet instead of you
     likes         ids of food from content/items.js or food.js. Worth double
     power1        what it does from the start: name, about, does / effects
     power2        what it learns when it's grown (levels.grown)
       does        the same pieces as in classes (docs/ADD-A-CLASS.md), and
                   four of its own:
                     bite   { times, stun, first }  a stronger hit: how much
                            stronger, chance to stun, only the first turn
                     heals  { share, every }  gives you health every so many turns
                     saves  1 = once a fight you stay up with 1 health
                     brings { every: hours, list: [food ids] }  leaves food in
                            your bag every so often
       effects     the same words as in content/stats.js (dodge, gifts ...)
   ===================================================================== */
export default {
  cages: {
    fromFloor: 2,             // the first floor where a boss has a key
    doors: 3,                 // how many cages you choose from
    biscuits: 2,              // pet biscuits you find in the room
  },

  winning: {
    trust: 6,                 // how much it takes
    snack: 1, favourite: 2, biscuit: 2,
    fight: 1,                 // for a fight you win while it watches
  },

  levels: {
    share: .5,                // of the XP you get from a fight
    catchUp: .35,             // and this much more for every level it's behind you
    per100Metres: { gps: 5, tap: 1 },   // walking together. Real steps count for much more
    grown: 15,                // fully grown: learns its second power and stops getting bigger
    size: { young: .68, grown: 1.12 },  // how big at level 1 and when grown
  },

  bond: {
    hearts: [15, 45, 100, 200, 360],    // points for each heart
    each: { power: .04, health: .05 },  // what one heart adds
    win: 2, snack: 3, favourite: 6, biscuit: 6, per100Metres: { gps: 2, tap: .25 },
    meals: 3,                 // it's full after this many
    hungryAfterHours: 3,      // and has room for one more after this long
  },

  fights: {
    wildness: .15,            // how much its hits go up and down
    armour: .35,              // share of a hit it shrugs off
    backAfterMinutes: 90,     // knocked out: back by itself after this. A rest in a Safe Room is quicker
    healsPerMinute: .03,      // health it gets back while you walk around
  },

  /* sold at every Safe Room counter. slot 'collar' is worn and seen; 'food' and 'balm' are used up.
     gives: power, health (.05 = 5% more) or xp */
  things: {
    pet_biscuit: { slot: 'food', name: 'Pet Biscuit', price: 15, icon: 'heart', about: 'Every animal likes it. So did one of the keepers.' },
    fancy_biscuit: { slot: 'food', name: 'Enhanced Pet Biscuit', price: 60, icon: 'star', xp: 120, about: 'Something in it makes them grow. The packet says not to ask, so that’s what the packet says.' },
    critter_balm: { slot: 'balm', name: 'Critter Balm', price: 40, icon: 'plus', about: 'Your healing doesn’t work on animals. This does. Gets a knocked-out pet up anywhere.' },
    string: { slot: 'collar', name: 'A Bit of String', price: 0, colour: '#c8b08a', about: 'It came with it.' },
    red_collar: { slot: 'collar', name: 'Red Collar', price: 80, colour: '#e8304a', gives: { health: .1 }, about: 'Sturdy. Says GOOD on it. Doesn’t say what at.' },
    blue_collar: { slot: 'collar', name: 'Transit Collar', price: 80, colour: '#2a8ae8', gives: { xp: .15 }, about: 'Made from a bus seat. You’ve sat on this collar.' },
    acid_collar: { slot: 'collar', name: 'Hi-Vis Collar', price: 140, colour: '#d8ff2a', gives: { power: .1 }, about: 'So they can see it coming. That’s the idea.' },
    violet_collar: { slot: 'collar', name: 'Velvet Rope', price: 260, colour: '#a464ff', gives: { health: .15, xp: .1 }, about: 'From outside a club. Your pet is on the list. You aren’t.' },
    gold_collar: { slot: 'collar', name: 'Gold Chain', price: 600, colour: '#ffcf3a', gives: { power: .15, health: .15 }, about: 'Not real gold. Really heavy, though.' },
  },

  kinds: {
    raptor_chick: {
      name: 'Mongoliensis Chick', short: 'Biscuit', from: 'books', model: 'raptor_chick', size: 1, ink: 'orange', job: 'biter', power: .43, health: .75, takes: .08,
      colours: { body_c: '#e88a3a', belly: '#ffe6b8', accent: '#23a8b8', eye: '#2a1a10' }, likes: ['lane_dog', 'scratchings', 'strike_wings', 'school_dinner'],
      about: 'A feathered dinosaur the size of a goose. It has bitten the cage, the key, and the man who sold the cage.',
      power1: { name: 'Bites first', about: 'Its first bite in a fight is twice as hard.', does: { bite: { times: 2, first: true } } },
      power2: { name: 'Pounce', about: 'Jumps on things. One bite in four makes them lose their turn.', does: { bite: { stun: .25 } } },
    },
    bin_raccoon: {
      name: 'Bin Raccoon', short: 'Lids', from: 'ours', model: 'bin_raccoon', size: .92, ink: 'green', job: 'helper', power: .26, health: .85, takes: .07,
      colours: { body_c: '#8a8898', belly: '#f2ecf4', accent: '#2e2838', eye: '#1a1420' }, likes: ['old_sandwich', 'tin_no_label', 'platform_pasty', 'popcorn'],
      about: 'It has been through your bag already. It left a note about the sandwiches.',
      power1: { name: 'Light fingers', about: '15% more gold, and now and then a snack from somebody who won’t miss it.', does: { gold: 1.15, snackChance: .06 } },
      power2: { name: 'Look over there', about: 'One time in twelve the monster is busy watching the raccoon and forgets its turn.', does: { daydream: .08 } },
    },
    manhole_tortoise: {
      name: 'Manhole Tortoise', short: 'Lid', from: 'ours', model: 'manhole_tortoise', size: .85, ink: 'acid', job: 'guard', power: .18, health: 1.7, takes: .16,
      colours: { body_c: '#7a9a5a', belly: '#e8dca8', accent: '#5a6070', eye: '#2a2a1a' }, likes: ['pickled_egg', 'dandelion_pint', 'ploughmans', 'barley_water'],
      about: 'It was asleep under the street when they put the cover on. That was 1911. It’s still composing the complaint.',
      power1: { name: 'In the way', about: 'About one attack in six hits the tortoise and not you. It hardly notices.', does: {} },
      power2: { name: 'Lid down', about: 'Once in a fight, the hit that would finish you hits a manhole cover.', does: { saves: 1 } },
    },
    lamp_moth: {
      name: 'Lamp Moth', short: 'Watt', from: 'ours', model: 'lamp_moth', size: .95, ink: 'violet', job: 'helper', power: .16, health: .6, takes: .04,
      colours: { body_c: '#e8dcc8', belly: '#fff6e0', accent: '#a86ad0', eye: '#1a1428' }, likes: ['flat_cola', 'neon_float', 'blue_slush', 'express_fizz'],
      about: 'Used to go round and round a streetlamp. You’re the streetlamp now. Try to deserve it.',
      power1: { name: 'Warm dust', about: 'Every third turn it shakes some light on you: 4% of your health back.', does: { heals: { share: .04, every: 3 } } },
      power2: { name: 'Bright side', about: 'In its light, nothing can fake you out. The fog on your Map clears further too.', does: { noFakes: true, mapSees: 1.3 } },
    },
    post_pigeon: {
      name: 'Post Pigeon', short: 'Second Class', from: 'ours', model: 'post_pigeon', size: .85, ink: 'cyan', job: 'helper', power: .26, health: .65, takes: .05,
      colours: { body_c: '#9aa4bc', belly: '#d8deea', accent: '#5a6484', eye: '#ff7a2a' }, likes: ['cone_of_chips', 'one_flavour_crisps', 'crawler_biscuit', 'buffet_roll'],
      about: 'Delivers. Nobody asked it to and nobody knows for whom. The hat is real.',
      power1: { name: 'Something came for you', about: 'Twice a day it brings you food. Don’t ask who it was addressed to.', does: { brings: { every: 12, list: ['crawler_biscuit', 'flat_cola', 'cone_of_chips', 'pickled_egg', 'pocket_mints', 'healing_potion'] } } },
      power2: { name: 'From up there', about: 'You read names 40% further away, and dodging is a little easier.', does: { sees: 1.4 }, effects: { dodge: .08 } },
    },
    mop_dog: {
      name: 'Mop Dog', short: 'Bucket', from: 'ours', model: 'mop_dog', size: 1, ink: 'pink', job: 'biter', power: .38, health: 1.1, takes: .09,
      colours: { body_c: '#efe4cc', belly: '#fffaf0', accent: '#d8c6a0', eye: '#1a1420' }, likes: ['crawler_biscuit', 'full_supper', 'any_day_roast', 'lane_dog'],
      about: 'It’s a dog, or it’s a mop. It loved you before you opened the cage, and that’s the whole of its plan.',
      power1: { name: 'Look at it, though', about: 'The viewers love it: 10% more of them.', does: { viewers: 1.1 } },
      power2: { name: 'Wouldn’t leave you', about: 'The worse you’re doing, the harder you both hit: up to 20% more.', does: { lastStand: .2 } },
    },
  },

  jobs: { biter: 'Hits hard', guard: 'Takes hits for you', helper: 'Helps out' },

  words: {
    menu: { none: 'Beat a boss on Floor 2 to find one', key: 'You have a cage key', keys: 'You have {n} cage keys' },
    room: { title: 'The Cage Room', kick: 'Behind the boss', open: 'Open this cage', one: 'One key, one cage. The others get another chance another day. They said to say that.', later: 'Decide later', sure: 'It comes out wild. It’ll walk with you, but it won’t fight yet.' },
    key: { name: 'A cage key', say: 'There’s a door behind where it was sitting, and a noise behind the door.', go: 'Open the door' },
    wild: 'Wild. Feed it, or win a fight while it watches.', trust: 'Trust', wonKick: 'It’s yours', won: 'It has decided. {name} fights beside you now.',
    up: '{name} is level {level}', grownKick: 'Fully grown', heart: '{name} likes you more. {n} of 5 hearts.', out: '{name} is knocked out. A rest in a Safe Room gets it back up, or {time}.', knocked: '{name} is down!', back: '{name} is back on its feet.',
    full: 'It’s full. It’ll have room again in {time}.', walks: 'Walking with you', carrier: 'In the carrier', takeOut: 'Take out', putAway: 'Into the carrier', nofood: 'Nothing to feed it. Safe Room keepers sell pet biscuits.',
    brought: '{name} brought you something: {food}', tellCap: 'It can’t get ahead of you: level {level} is as far as it goes today.', saved: '{name} took that one!', intercept: 'It’s after {name}!',
  },
};
