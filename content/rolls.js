/* =====================================================================
   RANDOM ENCHANTMENTS, AND GEAR CHOSEN FOR YOU    guide: docs/MAGIC-GEAR.md
   What ordinary weapons and armour can come out of a box with. A roll is
   written on the item once, when the box opens, and never changes after.
   After a change run  node tools/check.mjs : it opens many thousands of boxes
   and shows how often each kind turns up.
   ===================================================================== */
export default {
  /* for each tier: the chance it's enchanted at all, how many powers (a list of
     chances for 1, 2, 3 ...), the chance it also has a catch, and how strong */
  tiers: {
    bronze:    { magic: .1,  powers: [1],         catch: .35, strength: [.6, .85] },
    silver:    { magic: .24, powers: [.92, .08],  catch: .38, strength: [.75, 1] },
    gold:      { magic: .5,  powers: [.75, .25],  catch: .42, strength: [.9, 1.2] },
    platinum:  { magic: .8,  powers: [.5, .42, .08],  catch: .45, strength: [1.05, 1.35] },
    legendary: { magic: 1,   powers: [.2, .55, .25],  catch: .5,  strength: [1.2, 1.55] },
    celestial: { magic: 1,   powers: [0, .5, .5],     catch: .5,  strength: [1.4, 1.8] },
  },
  boss: { magic: 1.5, strength: 1.1 },      // a boss's box: this many times the chance, and this much stronger
  catchPays: .18,                           // a catch makes the powers this much stronger, times its weight (1 to 3)
  /* now and then one is truly wild: an extra power, an extra catch, everything stronger */
  wild: { chance: .02, strength: 1.35, name: 'Utterly' },
  most: 1.9,                                // no power ever gets stronger than this many times its number in effects.js

  /* the same power twice is never rolled, nor two from one of these lines */
  notTogether: [
    ['shrunken', 'overgrown', 'big_headed'], ['floaty', 'heavy', 'shrunken'], ['squeaky', 'loud', 'hush', 'confetti'], ['nimble', 'big_headed', 'overgrown'],
    ['avalanche', 'sorry'], ['fuse', 'stormy'], ['pockets', 'leaky'], ['showy', 'smelly', 'charm'], ['legs', 'heavy', 'stormy', 'magnetic'], ['narrated', 'sorry', 'fragile', 'hiccupy', 'sneezy', 'dozy'], ['double', 'cutlery'], ['spite', 'fragile'],
  ],
  /* what suits which place on the body. A place that isn't listed takes anything */
  places: {
    weapon: ['thirst', 'embers', 'double', 'keen', 'avalanche', 'momentum', 'frost', 'complaints', 'fuse', 'brawn', 'fingers', 'ideas', 'sorry', 'hiccupy', 'loud', 'heavy', 'bleeding', 'narrated', 'sneezy', 'magnetic', 'dozy', 'confetti', 'dazzling', 'jinxed'],
    legs: ['nimble', 'mending', 'hush', 'legs', 'exit', 'stout', 'fingers', 'lamp', 'avalanche', 'comeback', 'pockets', 'luck', 'squeaky', 'backwards', 'heavy', 'floaty', 'smelly', 'dazzling', 'henpecked', 'shrunken', 'overgrown', 'jinxed', 'leaky'],
  },
  /* nobody needs a fuse on a hat unless they throw things: these only turn up on a weapon that goes off, or in gear chosen for you */
  onlyFor: { fuse: 'boom' },

  /* ---------- gear chosen for you. Some boxes hold one piece picked by how you play ----------
     chance   how often a box of this kind has one, at the earliest from your `after`th win
     id: never change one that's live, it's written on the item.
     Every line that fits is a candidate; `weight` makes one likelier. `need` looks only at what's already in your save:
       swing: 'punch'       how the weapon you've won most fights with lately is used (or the one you hold)
       stat: 'intelligence' your highest stat, clearly
       fled / lost / perfect / won   fights you ran from, lost, perfect taps for each win, wins: '>=5'
       beat: 'goblin', times: 8      a kind you've beaten that often
       species / class / got (an achievement)
     want     powers it comes with (one of these), and optionally: slot, items (one of these things), swing (a weapon used that way)
     why      the line on its card, so you know it was picked for you
     One in `surprise` of them ignores all this on purpose and is picked for somebody quite different */
  forYou: {
    chance: { adventurer: .1, boss: .22, patron: .3 }, after: 12, surprise: 6, strength: 1.12,
    oddWhy: 'This was picked for somebody else. They’re not coming back for it.',
    lines: [
      { id: 'fists', need: { swing: 'punch' }, want: { powers: ['double', 'thirst', 'spite'], slot: 'hands' }, why: 'You punch things. Somebody noticed your knuckles.' },
      { id: 'more_fists', need: { swing: 'punch' }, want: { powers: ['avalanche', 'keen'], swing: 'punch' }, why: 'You keep using your fists, so here’s something to put on them.' },
      { id: 'heavy_hands', need: { swing: 'overhead' }, want: { powers: ['brawn', 'avalanche'], slot: 'hands' }, why: 'For somebody who swings first and swings second.' },
      { id: 'heavy_weapon', need: { swing: 'overhead' }, want: { powers: ['momentum', 'embers'], swing: 'overhead' }, why: 'You like them heavy. This one’s heavy.' },
      { id: 'long_reach', need: { swing: 'thrust' }, want: { powers: ['keen', 'nimble'], swing: 'thrust' }, why: 'You prefer things at arm’s length. So does this.' },
      { id: 'thrower_hands', need: { swing: 'throw' }, want: { powers: ['fingers', 'double'], slot: 'hands' }, why: 'You throw everything. We’d like some of it back.' },
      { id: 'thrower_legs', need: { swing: 'throw' }, want: { powers: ['nimble', 'exit'], slot: 'legs' }, why: 'You fight from over there. These help you stay over there.' },
      { id: 'bomber', need: { got: 'boom' }, want: { powers: ['fuse', 'embers'], items: ['goblin_dynamite', 'jug_o_boom', 'hob_lobber'] }, why: 'You blew something up and smiled. It’s on film.' },
      { id: 'strong', need: { stat: 'strength' }, want: { powers: ['brawn', 'complaints'], slot: 'body' }, why: 'For your muscles. All of them asked.' },
      { id: 'tough', need: { stat: 'constitution' }, want: { powers: ['stout', 'spite', 'shell'], slot: 'body' }, why: 'You take a lot of hits. This makes a point of it.' },
      { id: 'quick', need: { stat: 'dexterity' }, want: { powers: ['nimble', 'hush'], slot: 'legs' }, why: 'You’re quick. This is for being quicker.' },
      { id: 'clever', need: { stat: 'intelligence' }, want: { powers: ['ideas'], slot: 'head' }, why: 'We measured your head while you were thinking.' },
      { id: 'loved', need: { stat: 'charisma' }, want: { powers: ['showy', 'charm'], slot: 'back' }, why: 'The audience had a whip-round.' },
      { id: 'runner', need: { fled: '>=6' }, want: { powers: ['exit', 'legs'], slot: 'legs' }, weight: 2, why: 'You leave early. This helps you leave earlier.' },
      { id: 'loser', need: { lost: '>=5' }, want: { powers: ['not_today', 'comeback', 'shell'], slot: 'body' }, weight: 2, why: 'You’ve died a bit. We’d like you to die a bit less.' },
      { id: 'timing', need: { perfect: '>=1.6' }, want: { powers: ['keen', 'nimble'], slot: 'extra' }, why: 'Your timing’s been noticed. By people with watches.' },
      { id: 'upstart', need: { got: 'punching_up' }, want: { powers: ['complaints', 'comeback'], slot: 'extra' }, why: 'You pick on things bigger than you. Here’s some paperwork for it.' },
      { id: 'goblin_foe', need: { beat: 'goblin', times: 10 }, want: { powers: ['thirst', 'spite'], items: ['goblin_club', 'lampshade_crown'] }, why: 'The goblins had a collection. Not to give. To take. We took it.' },
      { id: 'llama_foe', need: { beat: 'bad_llama', times: 6 }, want: { powers: ['stout', 'charm'], items: ['llama_gilet'] }, why: 'They’ve all heard of you, up in the hills. One of them knitted this. Angrily.' },
      { id: 'veteran', need: { won: '>=60' }, want: { powers: ['momentum', 'mending'], slot: 'back' }, why: 'You just keep going. It’s good television and it’s slightly worrying.' },
    ],
  },

  /* ---------- unique pieces (content/uniques.js): the chance that a box holds one ---------- */
  uniques: {
    box:  { bronze: .004, silver: .012, gold: .04, platinum: .08, legendary: .15, celestial: .25 },   // in any box: one that could turn up on this floor
    boss: { ours: .15, books: .04, sureAfter: 7 },   // in the box of the boss it belongs to: the chance for one of ours, for one of the books', and after how many of that boss's boxes without one of ours it's certain
    booksShare: .25,                                // of the ones in any box, how many are the books' own
  },
};
