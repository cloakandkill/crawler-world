# The days of a floor

Why it pays to stay: each day on a floor brings a bigger audience, better boxes and something new, and stronger monsters.
Leaving is always allowed. It starts you at Day 1 downstairs, and what you didn't do up here is gone.

Everything is in **`content/days.js`**. **See it without playing:** open [`days.html`](../days.html), pick a floor and a day.

## Change a day
Each floor has a list with one card for each day. Change a card, reload.

```js
{ name: 'Goblin Payday', tease: 'Goblins everywhere, and they’ve just been paid.', viewers: 1.6, xp: 1.25, gold: 2,
  levels: 1, danger: 1, hits: 1.25, more: { goblin: 4 }, drops: .06, better: .2,
  say: 'It’s goblin payday! …',
  request: { text: 'Beat 4 goblins', when: 'fight.won', if: { monster: 'goblin' }, count: 4, box: ['survivor', 'bronze'] } },
```
Every word is explained in the file. Leave out what stays normal (`usual`).

| I want to… | Do |
|---|---|
| make a late day more tempting | raise its `viewers`, `drops` or the `box` of its `request` |
| have more or fewer better boxes late | **`boxLift`**, one number at the top: .06 = on the last day about one box in sixteen comes one tier better. The normal odds are `dropped` in `content/loot-boxes.js` |
| make it more dangerous | `hits`, `holds`, `dare`, `quick`, `hunted`. `danger` is only the skulls people see |
| bring creatures from another floor | `guests: { kobold: 9 }` |
| have a boss that only comes out late | in the floor file: `{ use: 'roamers', fromDay: 6, list: ['my_boss'], … }`. `fromDay` works on any rule block |
| give a floor more or fewer days | `timerDays` in the floor file **and** the same number of cards here |
| add days to a new floor | copy a list and name it after the floor's `id`. Without a list, the numbers climb by themselves (`climb`) but nothing new happens |
| change what's said when somebody leaves | `sendOff` |

Then run `node tools/check.mjs`. It complains when a day brings fewer viewers than the one before, because leaving then is the smart move.

## Crowd Requests
One small job a day. It stays open until you leave the floor and pays its box **once ever**, so going up and down again earns nothing.
`when` and `if` work as in [achievements](ADD-AN-ACHIEVEMENT.md), so any [event](EVENTS.md) will do. Never ask for distance, speed or a time limit:
people do this on real streets.

## When is it a new day
- A day is a day you play. It counts after three minutes of play or one finished fight, so just looking in costs nothing.
- It starts at 4 in the morning, and never while you're playing: only after a break of half an hour.
- **People who play a lot** can sleep in a Safe Room once a day, after that day's Crowd Request: the floor moves on to its next day (`sleep`).
- **Time's up, Stairwell open:** you end up on the next floor. **Still shut:** the floor starts again. Either way you keep your gear (`onTimeout` in `content/settings.js`).
- Playing with somebody on another day works: monsters, days and requests are each player's own.

## Keeping it fair
- **The boss on the Stairwell never changes**, and neither do the other bosses, so the way out is as hard on the last day as on the first.
- Patron Boxes and Crowd Requests pay once per floor, ever. Gold, boxes and viewers for leaving come the first time only.
- Monsters far below your level are worth less XP, fewer boxes and fewer viewers (`fights.outgrown` in `content/settings.js`), so nobody has to grind a floor they've outgrown.
- If you arrive stronger than a floor expects, its monsters come up to meet you, a little (`followsUpTo`).

## Is staying worth it?
`node tools/balance_days.mjs` plays 16 days with the game's own rules, for ten minutes a day and for two hours. December 25, 2026:

| After 16 days | Level | Strength | Gear | Boxes | Most viewers |
|---|---|---|---|---|---|
| **Before this (after 15 days):** 10 minutes a day, leaves at once | 36 | | 212 | 78 | 5,400 |
| **Before this (after 15 days):** 10 minutes a day, stays | 23 | | 174 | 88 | 5,800 |
| **Now:** 10 minutes a day, leaves at once | 24 | 489 | 127 | 62 | 8,700 |
| **Now:** 10 minutes a day, stays | 25 | 557 | 156 | 94 | 22,600 |
| **Now:** 2 hours a day, leaves at once | 30 | 787 | 165 | 76 | 5,500 |
| **Now:** 2 hours a day, stays | 31 | 861 | 196 | 155 | 24,000 |
| **Now:** 2 hours a day, stays and sleeps ahead | 34 | 1,043 | 211 | 142 | 25,100 |

(“Now” counted again after boxes went mostly Bronze, [LOOT-ODDS.md](LOOT-ODDS.md).) Strength is damage times health. In the first week somebody who rushes down is still a few levels ahead, because deeper monsters are worth more;
by the end of Floor 2 the one who stayed has passed them. Its players tap well and never chat, so go by the differences.

## From the books, and what's ours
- **Books:** a timer on every floor, those who go down early miss the training, the audience grows enormously by a floor's end, sleeping in Safe Rooms. (Chapter summaries on supersummary.com and tvtropes.org, read December 2026.)
- **Ours:** the names of the days, Crowd Requests, viewers by day, both late bosses, sleeping ahead. In the books, being late is fatal. Here you keep everything.

## For code
```js
import * as DAY from './systems/days.js';
DAY.dayOf();           // 3, or null on a floor without days
DAY.today();           // today's card with everything filled in: .viewers, .levels, .danger, .shake …
DAY.requests();        // [{ day, text, n, need, done, box }]
DAY.jumpTo(6);         // for testing: make it Day 6 of this floor
DAY.leaving();         // what somebody would leave behind
```
`ST.FOE_TIMES` and `ST.XP_TIMES` (`js/core/stats.js`) let anything else make monsters tougher or worth more. If fights are ever shared between
players, use the day of whoever found the monster. Events: `day.started`, `day.slept`, `request.step`, `request.done`, and `floor.cleared` with `day`, `left`, `last` and `fell`.
