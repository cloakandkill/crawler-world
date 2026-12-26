/* =====================================================================
   VIEWER COUNT                                guide: docs/ADD-AN-ACHIEVEMENT.md
   What people see = a steady audience that grows with level and
   achievements + excitement, which fades by half every halfLifeMinutes of
   play. Only things done in the game count. Speed, distance and time of
   day never do.
   ===================================================================== */
export default {
  start: 40,
  perLevel: 60, perAchievement: 45,     // the steady audience
  halfLifeMinutes: 10,
  repeatFactor: .6,                     // the same trick again within 10 minutes is worth this much of the last time
  excitement: {
    'fight.won':     { base: 60, closeFight: 400, wayAboveLevel: 250, bareHanded: 300, untouched: 180 },   // closeFight: won at 15% health or less · wayAboveLevel: 3+ levels up
    'fight.lost':    { base: 120 },     // they do love a fall
    'fight.fled':    { base: -80 },
    'chase.started': { base: 25 },
    'chase.lost':    { base: 60 },      // however it ended: standing still counts as much as anything
    'ambush.made':   { base: 90 },
    'boss.beaten':   { base: 900 },
    'boss.near':     { base: 40 },
    'achievement.earned': { base: 150 },
    'loot.opened':   { base: 25 },
    'oddment.used':  { base: 5 },
    'gear.tossed':   { base: 35 },
    'floor.cleared': { base: 1200 },
    'wall.crossed':  { base: 15 },
  },
  /* ---------- followers: people who bookmarked your show ----------       guide: docs/FOLLOWERS.md
     Viewers come and go, followers stay for good. While the crowd is excited, some of it follows you, second by second:
     everything that brings viewers brings followers in the minutes after it. Standing about brings nobody, and neither does
     walking faster or going down the stairs. Later days of a floor bring far more, because they bring more viewers. */
  followers: {
    perMinute: .035,            // this share of the excited crowd follows you, each minute of play
    watching: .06,              // each follower adds this many viewers to your steady audience ...
    watchingMost: 2500,         // ... up to this many
    already: { perWin: 12, best: .25 },   // what a hero from before there were followers starts with: per fight won, and this share of the best Viewer Count
    /* marks: each pays once ever. [followers, box or null, what the note says] box as in content/loot-boxes.js */
    marks: [
      [1, null, 'Your first follower. It has nine eyes, and all of them are on you'],
      [100, null, 'A hundred people you’ll never meet know what you had for breakfast'],
      [1000, ['patron', 'bronze'], 'Somebody’s started a fan club. It has a newsletter'],
      [5000, ['patron', 'bronze'], 'There’s a mug with your face on it. It’s not a good likeness'],
      [20000, ['patron', 'silver'], 'Children are dressing up as you. Badly, but with love'],
      [100000, ['patron', 'silver'], 'A moon has named its second-best car park after you'],
      [500000, ['patron', 'gold'], 'You are now a religion in two small places'],
    ],
  },
  patronBoxAt: [[1000, 'bronze'], [5000, 'bronze'], [15000, 'silver'], [50000, 'gold']],   // once per mark on each floor
};
