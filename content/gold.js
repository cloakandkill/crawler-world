/* =====================================================================
   GOLD                                            guide: docs/SOCIAL.md
   What it's for: food and drink in Safe Rooms, starting a guild, the
   guild's hall, trades and gifts.
   Gold is only ever earned by playing. Nothing sells it.

   earn: event name: how much. One number, or [least, most] for a random
     amount. perLevel adds that much for each level of the monster.
     The list of events is in docs/EVENTS.md.
   Prices: content/food.js (food), content/guilds.js (guild) and
   content/social.js (trade fees). The checker says how many fights a meal
   costs, so look there after changing what a fight pays.
   ===================================================================== */
export default {
  start: 40,                      // in a new crawler's pocket
  most: 999999,
  earn: {
    'fight.won':          { gold: [6, 11], perLevel: 1 },
    'boss.beaten':        { gold: 100 },
    'achievement.earned': { gold: 15 },
    'floor.cleared':      { gold: 150 },
    'level.up':           { gold: 10 },
    'viewers.mark':       { gold: 40 },
  },
  noneFromPractice: true,         // practice monsters carry no gold
  sayFrom: 1,                     // a small note appears for this much or more. 9999 = never
};
