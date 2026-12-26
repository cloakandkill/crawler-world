# Leveling pace

Levels follow the two leads of the books. All of it is in **`content/pace.js`**.

| Floor | The books' two leads | Here, if you stay to the last day |
|---|---|---|
| 1 | 1 to 10 | 10 |
| 2 | 10 to 13 | 13 |
| 3 | 13 to 21 and 19, then 27 and 26 in the finale | the day's level goes from 13 to 27 in 14 days |

## How it works
Every day you play has a level that belongs to it: **today's level**. You see it when you tap the day, or your own level.
- **Behind it**, XP counts more, up to 2.2 times, so somebody who plays ten minutes a day keeps up.
- **Past it**, XP comes slower and slower until your next day, and monsters drop half as many boxes. So two hours a day gives you gear, gold, skills and followers, and about one level more.
- It counts for **all XP**: fights, bosses, party bosses, duels, gifts, perks.
- It goes by **days played, not by floor**. Racing down makes nobody level faster.
- **Every day of a floor you skip** takes a little off today's level for good (`skipped`). The Stairwell says how much before you go.
- Sleeping ahead in a Safe Room is a day too.
- **Nobody loses a level.** A hero who was already further starts from there: about half a level a day until the normal pace has caught up (`headStart`).

## Change it
| I want to… | Do |
|---|---|
| have people end a floor on another level | `to` of that floor (and `from` of the next one) |
| give a new floor its pace | add its `id` to `floors`. Without it: 6 levels, over the floor's `timerDays` (`others`) |
| make the first days quicker | a smaller `shape` |
| be stricter or kinder past today's level | `ahead.each`: .15 is strict, .5 is mild. `free` lets you go a bit past it for nothing |
| help people who fall behind more | `behind` |
| switch it all off | `on: false` |
| change how much XP one level takes | `xpForLevel` in `content/settings.js`. That's how a level feels; the pace decides where you end |

Then run `node tools/balance_days.mjs`: it plays 16 days, ten minutes and two hours a day, and prints the level, with today's level behind it.
In [devmode](DEVMODE.md): Hero > Leveling pace.

## For code
`js/systems/pace.js`: `earn(n)` what reaches you of n XP · `worth()` what 1 XP counts for now · `line()` today's level · `say()` the words for a
screen. Give XP only through `gainXp(n)` in `js/game.js`: it does all this and gives back what really arrived. Saved in `S.pace`.

## Where the numbers come from
Read December 26, 2026, on fan pages. None is official: where they and the books differ, the books win.
- chapter-summaries.com, book 1: both leads 5, 7, 8, 9 and 10 on Floor 1; 11 on Floor 2. Book 2: 13 at the start of Floor 3; 14, 15, 18, 19, 21 and 19; 27 and 26 in the epilogue.
- crawlerscookbook.com and dungeon-crawler-carl.wiki: both 13 at the end of book 1. dccdatabase.com: 13 at the end of book 1, 26 at the end of book 2.
- **Ours:** that a day has a level, the catching up, the slowing down.
