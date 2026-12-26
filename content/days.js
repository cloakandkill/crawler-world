/* =====================================================================
   THE DAYS OF A FLOOR                             guide: docs/DAYS.md
   Why it pays to stay: every day on a floor brings more viewers, better
   boxes and something new, and the monsters get stronger as the collapse
   comes closer. Going down is always allowed. It just starts again at Day 1.

   A day is a day you play, not a day on the calendar. How many a floor has
   is `timerDays` in its file (content/floors). After a change run
     node tools/check.mjs          finds mistakes
     node tools/balance_days.mjs   plays weeks: leaving early against staying
   ===================================================================== */
export default {
  /* ---------- when is it a new day ---------- */
  startsAtHour: 4,          // a new day begins at 4 in the morning, so a late evening is still today
  countsAfterMinutes: 3,    // only a day with this much play, or one finished fight, uses up a day. Just looking in is free
  breakMinutes: 30,         // it never turns into the next day while you play: only after a break this long

  /* the days are over. If you've opened the Stairwell: 'goDown' = you end up on the next floor · 'startOver' = this floor
     starts again. With the Stairwell still shut the floor always starts again. What happens to your gear: onTimeout in settings.js */
  whenOpen: 'goDown',

  /* somebody who stayed arrives downstairs stronger than the floor expects. Its monsters then go up to that level too, but
     never more than this far over the floor's own limit. The boss on the Stairwell stays the same: that's your reward */
  followsUpTo: 6,

  /* for people who play a lot: once today's Crowd Request is done, they can sleep in a Safe Room until the floor's next day */
  sleep: { perRealDay: 1 }, // how often in one real day. 0 = nobody can

  /* THE ONE NUMBER for better Loot Boxes on later days: on a day with better: 1, this share of the boxes comes one tier better
     than it would have. .06 = about one in sixteen. 0 = the same boxes every day. The normal odds aren't set here:
     they are `dropped` in content/loot-boxes.js, and each boss's own box in content/monsters.js */
  boxLift: .06,

  /* ---------- the words for one day. What isn't written on a card is taken from here ----------
     name      on the poster in the morning · tease = what other days say about it
     say       the Showrunner's line, 130 letters or fewer
     viewers   everything exciting brings this many times the viewers
     xp        monsters are worth this many times the XP
     gold      and carry this many times the gold
     levels    monsters can be this many levels stronger than the floor's own limit
     danger    0 to 5, the skulls people see. Only a picture: the numbers below do the work
     hits      ordinary monsters hit this many times as hard · holds = and have this many times the health.
               Bosses never change, so the way down is as hard on the last day as on the first
     dare      added to the chance of a monster far too strong for you (dareChance in the floor file)
     quick     monsters swing this many times as fast · fakes = how much more often they fake
     hunted    the pause between chases, times this: .7 = they come after you sooner. Tapping only, never on real streets
     guests    monsters from somewhere else that turn up today: { kobold: 5 } (bigger = more often)
     more      of the floor's own monsters, how many times as many: { goblin: 3 }
     drops     added to how often ordinary monsters drop an Adventurer Box: .05 = five more in a hundred
     better    how much of `boxLift` counts for those boxes: 0 none, 1 all of it
     bossBetter  the same for Boss Boxes: 2 = twice `boxLift`
     request   today's Crowd Request. It stays open until you leave the floor, and pays once.
               text, when, if, count work like in content/achievements.js · box = [which, tier]
     shake     true = the floor rumbles now and then
     sky       0 to 1: how much of `collapseSky` is in the air                                     */
  usual: { viewers: 1, xp: 1, gold: 1, levels: 0, danger: 0, hits: 1, holds: 1, dare: 0, quick: 1, fakes: 1, hunted: 1, drops: 0, better: 0, bossBetter: 0, shake: false, sky: 0 },
  collapseSky: { top: '#1a0508', middle: '#7a1020', low: '#ff4a1a', fog: '#4a1020', sun: '#ffb070' },

  floors: {
    /* ---------- Floor 1: seven days ---------- */
    tutorial: [
      { name: 'Opening Night', tease: 'Everybody’s first day.',
        request: { text: 'Win 3 fights', when: 'fight.won', count: 3, box: ['survivor', 'bronze'] } },
      { name: 'Word Gets Round', tease: 'The audience has told its friends.', viewers: 1.3, xp: 1.1, danger: 1, hits: 1.07, holds: 1.04,
        say: 'They came back! And they’ve brought their cousins. The cousins have opinions.',
        request: { text: 'Land 2 perfect hits in one fight', when: 'fight.won', if: { perfects: '>=2' }, box: ['survivor', 'bronze'] } },
      { name: 'Goblin Payday', tease: 'Goblins everywhere, and they’ve just been paid.', viewers: 1.6, xp: 1.25, gold: 2, levels: 1, danger: 1, holds: 1.07, hits: 1.18,
        more: { goblin: 4, goblin_engineer: 4, goblin_bomb_bard: 4, goblin_shamanka: 4 }, drops: .024,
        say: 'It’s goblin payday! Their pockets are full, their standards are low, and they’re in your street.',
        request: { text: 'Beat 4 goblins of any kind', when: 'fight.won', if: { monster: ['goblin', 'goblin_engineer', 'goblin_bomb_bard', 'goblin_shamanka', 'gaffer_sprocket'] }, count: 4, box: ['survivor', 'bronze'] } },
      { name: 'Boss’s Day', tease: 'Bosses can drop better boxes, all day.', viewers: 2, xp: 1.4, levels: 2, danger: 2, holds: 1.14, hits: 1.28, bossBetter: 2, better: .2,
        say: 'Today we celebrate management. Please bring a card, a small gift, and something heavy.',
        request: { text: 'Beat a boss', when: 'boss.beaten', box: ['survivor', 'bronze'] } },
      { name: 'Noise From Below', tease: 'Floor 2’s creatures come up to complain.', viewers: 2.6, xp: 1.6, levels: 2, danger: 3, holds: 1.25, hits: 1.42, dare: .04, hunted: .85, fakes: 1.1,
        guests: { kobold: 9, danger_dingo: 9, brindled_vespa: 6, laminak: 6 }, drops: .016, better: .4,
        say: 'The downstairs neighbours are at the door. All of them. They say it’s about the noise. It’s about the noise you’re about to make.',
        request: { text: 'Beat 2 visitors from Floor 2', when: 'fight.won', if: { monster: ['kobold', 'danger_dingo', 'brindled_vespa', 'laminak'] }, count: 2, box: ['survivor', 'bronze'] } },
      { name: 'Last Orders', tease: 'A new boss is out on the streets, ringing a bell.', viewers: 3.4, xp: 1.8, levels: 3, danger: 4, holds: 1.35, hits: 1.56, dare: .06, hunted: .75, quick: 1.03, fakes: 1.2, drops: .02, better: .7, sky: .35,
        say: 'Somebody’s ringing a bell. That means closing time. It does not mean you get to leave.',
        request: { text: 'Win a fight without being hit', when: 'fight.won', if: { hitsTaken: 0 }, box: ['survivor', 'bronze'] } },
      { name: 'The Finale', tease: 'Everybody is watching. The best boxes, and the worst monsters.', viewers: 8, xp: 2, gold: 1.5, levels: 4, danger: 5, holds: 1.49, hits: 1.77, dare: .1, hunted: .65, quick: 1.05, fakes: 1.3, bossBetter: 2, drops: .04, better: 1, shake: true, sky: .7,
        say: 'It’s the finale! The whole galaxy’s watching, the ceiling’s going, and somebody’s ironed the good curtain.',
        request: { text: 'Give them a show: win 5 fights', when: 'fight.won', count: 5, box: ['survivor', 'silver'] } },
    ],
    /* ---------- Floor 2: eight days ---------- */
    deep_maze: [
      { name: 'Lights Out', tease: 'New floor, new audience.',
        request: { text: 'Win 4 fights', when: 'fight.won', count: 4, box: ['survivor', 'bronze'] } },
      { name: 'Grubs Up', tease: 'The grubs are hatching.', viewers: 1.3, xp: 1.1, danger: 1, hits: 1.07, holds: 1.04, more: { brindle_grub: 3, cow_tailed_grub: 3, brindled_vespa: 4 },
        say: 'They were eggs yesterday. They grow up so fast. They grow up so fast that you should probably back away.',
        request: { text: 'Beat 3 grubs or vespas', when: 'fight.won', if: { monster: ['brindle_grub', 'cow_tailed_grub', 'brindled_vespa'] }, count: 3, box: ['survivor', 'bronze'] } },
      { name: 'Quiet, Please', tease: 'The show rewards good manners. And ambushes.', viewers: 1.6, xp: 1.25, levels: 1, danger: 1, holds: 1.07, hits: 1.14, hunted: .85,
        say: 'We’ve had complaints about the volume. Today, kindly hit things without letting them know first.',
        request: { text: 'Win a fight without being hit', when: 'fight.won', if: { hitsTaken: 0 }, box: ['survivor', 'bronze'] } },
      { name: 'Dog Day', tease: 'Dingoes, in packs, with paperwork.', viewers: 2, xp: 1.4, gold: 1.5, levels: 2, danger: 2, holds: 1.1, hits: 1.25, hunted: .75, more: { danger_dingo: 5 }, drops: .016, better: .2,
        say: 'Somebody’s left the gate open. It was me. It tests very well.',
        request: { text: 'Beat 2 Danger Dingoes', when: 'fight.won', if: { monster: 'danger_dingo' }, count: 2, box: ['survivor', 'bronze'] } },
      { name: 'Boss’s Day', tease: 'Bosses can drop better boxes, all day.', viewers: 2.4, xp: 1.5, levels: 3, danger: 3, holds: 1.18, hits: 1.35, bossBetter: 2, better: .4,
        say: 'It’s Boss’s Day again. Yes, again. They voted for it. They’re the only ones who get a vote.',
        request: { text: 'Beat a boss', when: 'boss.beaten', box: ['survivor', 'bronze'] } },
      { name: 'Visitors From the City', tease: 'Floor 3’s creatures get lost and end up here.', viewers: 3, xp: 1.7, levels: 4, danger: 3, holds: 1.25, hits: 1.45, dare: .04, hunted: .75, fakes: 1.1, guests: { street_urchin: 7, circus_lemur: 8, clown: 9, ruin_flocker: 6 }, drops: .016, better: .7,
        say: 'A coach party from Floor 3. They’re lost, they’re cross, and one of them is a clown. Isn’t one of them always a clown.',
        request: { text: 'Beat 2 visitors from Floor 3', when: 'fight.won', if: { monster: ['street_urchin', 'circus_lemur', 'clown', 'ruin_flocker'] }, count: 2, box: ['survivor', 'bronze'] } },
      { name: 'Everything Must Go', tease: 'A new boss is clearing the floor, room by room.', viewers: 4, xp: 1.9, levels: 5, danger: 4, holds: 1.35, hits: 1.59, dare: .06, hunted: .7, quick: 1.03, fakes: 1.15, drops: .024, better: .7, sky: .35,
        say: 'The removal firm’s here. They’re taking the furniture. Then the walls. You’re on the list. You’re under “lamps”.',
        request: { text: 'Win 2 fights with 2 perfect hits each', when: 'fight.won', if: { perfects: '>=2' }, count: 2, box: ['survivor', 'silver'] } },
      { name: 'The Finale', tease: 'Everybody is watching. The best boxes, and the worst monsters.', viewers: 8, xp: 2, gold: 1.5, levels: 6, danger: 5, holds: 1.49, hits: 1.77, dare: .1, hunted: .6, quick: 1.05, fakes: 1.25, bossBetter: 2, drops: .04, better: 1, shake: true, sky: .7,
        say: 'Finale number two! Bigger! Darker! Structurally much worse! If you’ve got a last word, save it, I’ll want it for the trailer.',
        request: { text: 'Give them a show: win 5 fights', when: 'fight.won', count: 5, box: ['survivor', 'silver'] } },
    ],
  },

  /* a floor with `timerDays` and no list above gets this: from the first day's number to the last day's, as an even climb.
     Write it a list of its own soon: nothing new happens on these days */
  climb: { viewers: [1, 8], xp: [1, 2.2], levels: [0, 4], danger: [0, 5], hits: [1, 2.1], holds: [1, 1.7], dare: [0, .1], better: [0, 1], sky: [0, .7] },

  /* what the Showrunner says on the way down, by when you leave */
  sendOff: {
    early: ['Leaving already? The band’s still tuning up. I’d hired a fountain.', 'And they’re gone. There was a whole week in that. I had notes.', 'Day {day} of {days}. The audience has gone to make a sandwich.'],
    middle: ['Off so soon? You’ve missed the good bit. I’m not saying which bit.', 'Down they go, just as it was getting horrible. Pity.'],
    last: ['You stayed to the end! The whole galaxy stood up. Several of them can’t sit back down.', 'And THAT is how you leave a floor. Slowly, and last, and covered in it.'],
    fell: ['The floor left before you did. Very rude. Very good television.'],
  },

  /* ---------- the words on the screens. {n}, {day}, {days}, {times} are filled in ---------- */
  words: {
    request: 'Crowd Request', stay: 'Stay', last: 'Last day',
    lastDay: 'This is the last day. Go down before your next day of play, or the floor decides for you.',
    lastShut: 'This is the last day, and the Stairwell is still shut. If you don’t open it today, the floor starts over. You keep everything you own.',
    counts: 'Only days you play count, and a few minutes is plenty. Nothing here is faster if you hurry.',
    done: 'Done for today. Hunt on, or come back tomorrow', leaveNow: 'Take the Stairwell today',
    sleep: 'Sleep until tomorrow', sleepWhy: 'You’ve done today’s Crowd Request, so you can skip ahead to Day {day}. Once a day.', slept: 'You slept right through. It’s Day {day}',
    fell: 'The days on {floor} are over. Your Stairwell was open, so down you go. You keep everything you own.',
    downThere: 'Down there it’s Day 1 again, with an audience of about four.',
    sawItAll: 'You stayed to the end. Nobody can say you didn’t see it all.',
  },
};
