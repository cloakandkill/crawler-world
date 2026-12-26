/* =====================================================================
   HOW FAST YOU LEVEL                              guide: docs/PACE.md
   The two leads of the books are the yardstick: about level 1 when Floor 1
   opens and 10 when it closes, 10 to 13 on Floor 2, 13 to 27 on Floor 3.
   Every floor has a level it should end on, and every day you play has a
   level that belongs to it: the day's level. Behind it, XP comes faster.
   Past it, every bit of XP counts for less and less until your next day.
   Nobody ever loses a level.

   It goes by the days you've played, not by the floor you're on, so racing
   down the stairs makes nobody level faster. It counts for all XP: fights,
   bosses, party bosses, duels, gifts and requests.

   After a change:  node tools/balance_days.mjs   plays weeks and prints the levels
   ===================================================================== */
export default {
  on: true,                 // false = XP always counts in full, as before

  /* from, to   the level you should have when the floor opens, and when it closes
     days       how many days that takes. Leave it out where the floor has its own timerDays
     shape      1 = evenly spread · smaller = quick at first, slower later · bigger = the other way round */
  floors: {
    tutorial:  { from: 1, to: 10, shape: .62 },           // books: 1 to 10
    deep_maze: { from: 10, to: 13, shape: 1 },            // books: 10 to 13. Few levels, new toys instead
    over_city: { from: 13, to: 27, shape: 1, days: 14 },  // books: 13 to about 20, and 27 after its finale
  },
  others: { levels: 6, days: 10 },   // a floor that isn't in the list: this many levels in this many days

  behind: { each: .3, most: 2.2 },   // for each level you're behind the day's level XP counts this much more, up to `most` times
  ahead: { free: 0, each: .15, least: .02, boxes: .5 },   // `free` levels past it still count in full. Then XP counts .15 times one level on, .15 x .15 two levels on ... never less than `least`. boxes: past it, monsters drop this share of their boxes

  /* going down early: each day of a floor you never played takes this much off the day's level, for good. So whoever stays
     is always a little ahead of whoever rushed. The Stairwell says so before you go */
  skipped: .12,

  /* heroes who were already further than this when it came in, or who were lifted by devmode: for them the day's
     level starts where they are and goes up this much a day, until the normal one has caught up */
  headStart: .5,

  words: {
    name: 'Today’s level', line: 'Level {n} on this day of your crawl',
    behind: 'You’re behind it, so XP counts ×{times} until you catch up.',
    onIt: 'XP counts in full until you’re there. After that it comes slower until your next day.',
    ahead: 'You’re past it, so XP comes slower until your next day. Gold, skills and followers don’t.',
    toast: 'You’ve passed today’s level. XP comes slower until your next day',   // once a day, when it happens
  },
};
