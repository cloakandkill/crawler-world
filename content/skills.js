/* =====================================================================
   SKILLS: things you get better at by doing them   guide: docs/SKILLS.md
   Separate from stats and from your level. Each one starts the first time
   you do it, and every 5 levels it teaches you something.

   from     'books' = named after a skill in the books, 'ours'
   name, icon, ink, about      how it looks on the Skills screen
   how      in plain words: what makes it grow
   trains   what makes it grow: { on: an event (docs/EVENTS.md), xp: how much,
              if: facts that must fit, as in achievements.js,
              times: a fact to multiply by ('count' = for each one sold),
              flat: true = weak monsters teach as much as strong ones }
              Hits and dodges also count `grade` (below): a perfect tap is worth more.
              metres: { gps, tap } = xp for every 100 metres walked
   gives    what EVERY level adds. Two kinds of words:
              effects   the words from content/stats.js: { dodge: .006 }
              does      the pieces from js/systems/gifts.js: { swing: { punch: .02 } }
                        (for a piece that multiplies, .02 means 2% more per level)
   gifts    at 5, 10 and 15: { name, about, effects, does }. Here `does` is written
              as in classes.js: 1.2 = 20% more. `with: 'punch'` = only with that kind of weapon
   swing    the kind of weapon it belongs to. A class that `likes` it can go past 15
   further  other classes that can go past 15
   Run node tools/check.mjs after a change: it plays fights with every
   skill at 5, 10 and 15.
   ===================================================================== */
const SMALL = ['grout_rat', 'scatterer', 'green_slime', 'brindle_grub', 'cow_tailed_grub', 'cone_crab', 'penny_wisp'];   // what counts as small enough to step on

export default {
  /* ---------- how fast ----------
     xp from level n to n + 1 is  base × n ^ steeper. An ordinary hit is 1 xp, so level 5 is about 150 hits,
     level 10 about 1,070 and level 15 about 3,200 */
  pace: { base: 8, steeper: 1.6 },
  most: 15, mostWithClass: 20,
  gifts: [5, 10, 15],
  grade: { perfect: 1.5, good: 1, ok: .7, miss: .3 },
  /* a monster above your level teaches more, one below less: this much for each level between you */
  gap: { perLevel: .12, least: .2, most: 1.6 },
  /* somebody who played before skills existed gets a start: xp for each fight won, and for each 100 metres walked */
  headStart: { perWin: 2, per100Metres: .5, most: 150 },
  words: { learned: 'New skill: {name}', up: '{name} {level}', gift: '{name} level {level}', teaser: 'Something you haven’t tried yet', stats: 'You get better at whatever you do', hint: 'Every 5 levels a skill teaches you something new.' },

  list: {
    /* ---------- hitting things ---------- */
    pugilism: { from: 'books', name: 'Pugilism', icon: 'fist', ink: 'red', swing: 'punch', about: 'The noble art of hitting it until it stops.', how: 'Hit things with your fists, or anything you wear on them.',
      trains: [{ on: 'hit.landed', if: { swing: 'punch' }, xp: 1 }], gives: { does: { swing: { punch: .02 } } },
      gifts: { 5: { name: 'Iron Punch', about: 'A new move with your fists: slow, heavy, and it goes through armor.', with: 'punch', does: { move: { id: 'iron_punch', name: 'Iron Punch', about: 'Goes through armor. Every fourth turn', hurts: 1.5, ring: .85, rest: 3, pierce: true, swing: 'punch' } } },
        10: { name: 'Knuckles Like Curbs', about: 'Your bare hands count as a weapon.', does: { bareHands: 6 } }, 15: { name: 'One, Two', about: 'Now and then a punch lands twice.', with: 'punch', does: { echo: .15 } } } },
    powerful_strike: { from: 'books', name: 'Powerful Strike', icon: 'maul', ink: 'orange', swing: 'overhead', about: 'Up, then very much down.', how: 'Hit things with mauls, clubs, flails and signs.',
      trains: [{ on: 'hit.landed', if: { swing: 'overhead' }, xp: 1 }], gives: { does: { swing: { overhead: .02 } } },
      gifts: { 5: { name: 'Run-Up', about: 'The first hit of a fight does a quarter more.', with: 'overhead', does: { firstHit: 1.25 } }, 10: { name: 'Bell Ringer', about: 'A small chance each turn that it’s too dizzy to hit back.', with: 'overhead', does: { freeze: .07 } }, 15: { name: 'Second Nature', about: 'A perfect tap leaves the move ready to use again.', with: 'overhead', does: { keepReady: true } } } },
    pointy_end: { from: 'ours', name: 'Pointy End', icon: 'spear', ink: 'amber', swing: 'thrust', about: 'The other end is for you.', how: 'Stab things with spears, pokers and sticks.',
      trains: [{ on: 'hit.landed', if: { swing: 'thrust' }, xp: 1 }], gives: { does: { swing: { thrust: .02 } } },
      gifts: { 5: { name: 'Through the Gap', about: 'After a perfect dodge, your next stab does a quarter more.', with: 'thrust', does: { afterDodge: 1.25 } }, 10: { name: 'Soft Bits', about: '5% more chance to hit twice as hard.', with: 'thrust', effects: { crit: .05 } }, 15: { name: 'And Again', about: 'Now and then a stab lands twice.', with: 'thrust', does: { echo: .15 } } } },
    good_arm: { from: 'ours', name: 'Good Arm', icon: 'discus', ink: 'acid', swing: 'throw', about: 'You could have gone pro. There is no pro.', how: 'Throw things at things.',
      trains: [{ on: 'hit.landed', if: { swing: 'throw' }, xp: 1 }], gives: { does: { swing: { throw: .02 } } },
      gifts: { 5: { name: 'Right on the Nose', about: '5% more chance to hit twice as hard.', with: 'throw', effects: { crit: .05 } }, 10: { name: 'Early Post', about: 'The first throw of a fight does 40% more.', with: 'throw', does: { firstHit: 1.4 } }, 15: { name: 'Long Range', about: 'It spends its first turn just getting to you.', with: 'throw', does: { headStart: 1 } } } },
    explosives_handling: { from: 'books', name: 'Explosives Handling', icon: 'bomb', ink: 'orange', about: 'Still has all ten fingers. Nine of them are original.', how: 'Hit things with weapons that go off.', further: ['anarchist', 'bomb_tech'],
      trains: [{ on: 'hit.landed', if: { boom: true }, xp: 1 }], gives: { does: { explosives: .015 } },
      gifts: { 5: { name: 'Behind the Bin', about: 'Monsters’ bombs hurt you a fifth less.', does: { blasts: .8 } }, 10: { name: 'Bigger Bang', about: 'Things that go off do a tenth more.', does: { explosives: 1.1 } }, 15: { name: 'Fire in the Hole', about: 'Monsters’ bombs hurt you half as much.', does: { blasts: .62 } } } },
    smush: { from: 'books', name: 'Smush', icon: 'foot', ink: 'green', about: 'You have a foot. It has a floor. There’s something in between.', how: 'Beat small things: rats, slimes, grubs and anything you could step on.', small: SMALL, further: ['pest_exterminator', 'fighter'],
      trains: [{ on: 'fight.won', small: true, xp: 8, flat: true }], gives: { does: { small: .02 } },
      gifts: { 5: { name: 'Stomp', about: 'A new move in every fight. It may leave them flat for a turn.', does: { move: { id: 'stomp', name: 'Stomp', about: 'May stun. Every fifth turn', hurts: 1.15, ring: .9, rest: 4, stun: .3, swing: 'overhead' } } }, 10: { name: 'Steel Toecaps', about: 'You hit small things a quarter harder.', does: { small: 1.25 } }, 15: { name: 'Look Down', about: 'The first hit of any fight does 15% more.', does: { firstHit: 1.15 } } } },

    /* ---------- not being hit, and being hit ---------- */
    dodge: { from: 'books', name: 'Dodge', icon: 'dodge', ink: 'cyan', about: 'Be somewhere else. Be there first.', how: 'Tap in time when something swings at you.', further: ['rogue', 'swashbuckler', 'night_bus_driver'],
      trains: [{ on: 'hit.dodged', xp: 1 }], gives: { effects: { dodge: .006 } },
      gifts: { 5: { name: 'Light Work', about: 'Dodging takes half the stamina.', does: { dodgeCost: .5 } }, 10: { name: 'Seen It Before', about: 'Nothing fakes you out any more.', does: { noFakes: true } }, 15: { name: 'My Turn', about: 'After a perfect dodge, your next hit does 30% more.', does: { afterDodge: 1.3 } } } },
    thick_skin: { from: 'ours', name: 'Thick Skin', icon: 'shield', ink: 'bone', about: 'It’s mostly scar by now.', how: 'Get hit. It’s not a hard one to learn.', further: ['shieldmaiden', 'hedge_knight', 'prizefighter'],
      trains: [{ on: 'hit.taken', xp: 1.5 }], gives: { effects: { health: 3 } },
      gifts: { 5: { name: 'Calluses', about: 'A bit of extra armor, all the time.', does: { armour: 2 } }, 10: { name: 'Stubborn', about: 'Hits hurt less the closer you are to going down.', does: { toughLow: .2 } }, 15: { name: 'Serves You Right', about: 'A sixth of what hits you goes back.', does: { thorns: .16 } } } },
    regeneration: { from: 'books', name: 'Regeneration', icon: 'heart', ink: 'green', about: 'It grows back. Don’t ask what it was before.', how: 'Heal: eat, rest, or win a fight you were losing.', further: ['cleric', 'fighter'],
      trains: [{ on: 'room.rested', if: { healed: true }, xp: 14 }, { on: 'snack.eaten', xp: 2 }, { on: 'fight.won', if: { myHealth: '<=40' }, xp: 6 }], gives: { effects: { recovery: .04 } },
      gifts: { 5: { name: 'Walk It Off', about: 'You heal a third faster while you walk around.', does: { rest: 1.33 } }, 10: { name: 'Not Today', about: 'Once a fight, when you’re nearly down, a bit of health comes back.', does: { secondWind: .15 } }, 15: { name: 'Fast Healer', about: 'In a fight, everything that heals you heals a fifth more.', does: { healing: 1.2 } } } },

    /* ---------- not fighting ---------- */
    light_feet: { from: 'ours', name: 'Light Feet', icon: 'foot', ink: 'violet', about: 'Nobody heard that. Nobody heard that either.', how: 'Strike something that hasn’t noticed you, or lose something that has.', further: ['rogue'],
      trains: [{ on: 'ambush.made', xp: 14 }, { on: 'chase.lost', xp: 6, flat: true }], gives: { effects: { quiet: .008 } },
      gifts: { 5: { name: 'Boo', about: 'Your first hit on something that never saw you does 15% more.', does: { ambush: 1.15 } }, 10: { name: 'Soft Spot', about: '3% more chance to hit twice as hard.', effects: { crit: .03 } }, 15: { name: 'Nobody Home', about: 'Your first hit on something that never saw you does a third more.', does: { ambush: 1.16 } } } },
    legging_it: { from: 'ours', name: 'Legging It', icon: 'run', ink: 'pink', about: 'A tactical decision, made very quickly.', how: 'Run from fights, and get away from things that chase you.', further: ['parcel_courier'],
      trains: [{ on: 'fight.fled', xp: 10 }, { on: 'chase.lost', xp: 8, flat: true }, { on: 'run.failed', xp: 4 }], gives: { effects: { quick: .006 } },
      gifts: { 5: { name: 'Practised Exit', about: 'Running from a fight works a bit more often.', does: { leave: .08 } }, 10: { name: 'Eyes in the Back', about: 'Things that catch you no longer get the first swing.', does: { noPounce: true } }, 15: { name: 'Gone', about: 'Running from a fight works more often still.', does: { leave: .12 } } } },
    acute_ears: { from: 'books', name: 'Acute Ears', icon: 'bell', ink: 'amber', about: 'Something is breathing. It isn’t you. Check that it isn’t you.', how: 'Be noticed by monsters, and come near bosses.', further: ['pest_exterminator', 'hedge_knight'],
      trains: [{ on: 'monster.noticed', xp: 4, flat: true }, { on: 'boss.near', xp: 15, flat: true }, { on: 'roamer.saw', xp: 15, flat: true }], gives: { does: { warning: .03 } },
      gifts: { 5: { name: 'I Heard That', about: 'Monsters near you show on your Map, with names, even in the fog.', does: { mapMonsters: true } }, 10: { name: 'Snapped Twig', about: 'Once something notices you, you get a third longer before it moves.', does: { warning: 1.33 } }, 15: { name: 'Big Feet', about: 'Bosses near you show on your Map, even in the fog.', does: { mapBosses: true } } } },
    pathfinder: { from: 'books', name: 'Pathfinder', icon: 'map', ink: 'cyan', about: 'Knows where the stairs are. Has always known where the stairs are.', how: 'Walk. Real steps teach six times as much. Finding new places helps too.', further: ['night_bus_driver', 'parcel_courier'],
      trains: [{ metres: { gps: 3, tap: .5 } }, { on: 'stairwell.found', xp: 10 }, { on: 'saferoom.entered', if: { fresh: true }, xp: 8 }], gives: { does: { sees: .04 } },
      gifts: { 5: { name: 'Lay of the Land', about: 'The fog on your Map clears half as far again around you.', does: { mapSees: 1.5 } }, 10: { name: 'Going Down', about: 'Stairwells near you always show on your Map.', does: { mapStairs: true } }, 15: { name: 'Knows a Shortcut', about: 'You’re a little quicker on your feet.', effects: { quick: .05 } } } },
    iron_stomach: { from: 'ours', name: 'Iron Stomach', icon: 'biscuit', ink: 'orange', about: 'It was in the gutter. It was in date. One of those was enough.', how: 'Eat and drink things.', further: ['cleric'],
      trains: [{ on: 'snack.eaten', xp: 8 }], gives: { does: { snackKeep: .008 } },
      gifts: { 5: { name: 'Seconds', about: 'In a fight, everything that heals you heals a tenth more.', does: { healing: 1.1 } }, 10: { name: 'Crumbs', about: 'Now and then you find a snack after a win.', does: { snackChance: .05 } }, 15: { name: 'Doggy Bag', about: 'In a fight, one snack in four isn’t used up.', does: { snackKeep: .13 } } } },
    negotiation: { from: 'books', name: 'Negotiation', icon: 'coin', ink: 'acid', about: 'You talked a bear down four gold. It’s still upset.', how: 'Buy from the keepers, and sell to them.', further: ['car_boot_baron', 'bard'],
      trains: [{ on: 'gear.sold', times: 'count', xp: 3 }, { on: 'food.bought', times: 'n', xp: 4 }], gives: { effects: { prices: .01 } },
      gifts: { 5: { name: 'Loose Change', about: 'A tenth more gold from everything you do.', does: { gold: 1.1 } }, 10: { name: 'Regular', about: '5% better prices.', effects: { prices: .05 } }, 15: { name: 'Finder’s Fee', about: 'A fifth more gold from everything you do.', does: { gold: 1.1 } } } },
    showing_off: { from: 'ours', name: 'Showing Off', icon: 'star', ink: 'pink', about: 'There’s a camera there, there and there. You’ve waved at all three.', how: 'Win with style: perfect taps, not a scratch, or by a thread.', further: ['bard', 'child_actor', 'tribute_act'],
      trains: [{ on: 'fight.won', if: { perfects: '>=3' }, xp: 5 }, { on: 'fight.won', if: { hitsTaken: 0, turns: '>=3' }, xp: 5 }, { on: 'fight.won', if: { myHealth: '<=15' }, xp: 8 }, { on: 'viewers.mark', xp: 20 }], gives: { effects: { viewers: .015 } },
      gifts: { 5: { name: 'Good Side', about: 'A tenth more viewers from anything exciting.', does: { viewers: 1.1 } }, 10: { name: 'Autograph', about: 'A few monsters are fans, and miss their first turn.', effects: { charm: .05 } }, 15: { name: 'Household Name', about: 'Another 15% more viewers.', does: { viewers: 1.15 } } } },
  },
};
