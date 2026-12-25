# Tempers, sneaking and getting away

| I want to… | Open |
|---|---|
| decide which monster chases, runs or minds its own business | `content/tempers.js`, the list `who` |
| change how one temper works for everybody that has it | `content/tempers.js`, `kinds` |
| change how often chases happen, sneaking, sprinting, leaving a fight, the words | `content/stealth.js` |
| make something quieter or louder | `gear`, `looks` or `people` in `content/stealth.js`; Dexterity: `quick` and `quiet` in `content/stats.js` |

Then run `node tools/check.mjs` (finds typing mistakes) and `node tools/walk_test.mjs` (plays ten-minute walks and counts).

## The tempers
| Word | What it does |
|---|---|
| `calm` | looks up, carries on. Easy to ambush |
| `territorial` | tells you to leave its patch, then chases you off it. Goes home after |
| `hunting` | sees far, keeps going, follows your steps for a while when it can't see you. Swings first if it catches you |
| `pack` | calls its own kind |
| `ambusher` | short sight, no blind side, one quick dash |
| `shy` | runs from you |
| `guard` | bosses: never leaves its corner |

**Give a new monster a temper:** one line in `who`, `my_monster: 'pack'`. **Make it a bit different:**
`my_monster: { is: 'pack', speed: .8, follows: 8 }`. All the words are explained at the top of the file.
**A new temper:** copy one in `kinds` and rename it.

**What a player sees:** `?` = something half noticed you. `!` = it's sure, and about to move. A red label and an arrow at the
edge of the screen = it's after you. Amber = "leave my patch". A skull = eight or more levels above you, shown from 300 metres.
While you sneak, a fan on the ground shows how far each monster can see. The eye on the Sneak button fills as you're noticed.

**Level matters:** anything four or more levels under you runs from you, unless it's `brave`.

## Sneaking and the first swing
Sneaking by tapping is slower, costs extra stamina, and you walk right up to a monster before the fight starts. If it
still hasn't noticed: your first hit does half as much again and it misses its first turn (`ambush`; bosses less).
Being caught by a hunter or a pack means *they* swing first (`pounce`), and you can dodge it.

## Getting away
On the map: turn a corner, get far enough, outlast it, or go into a Safe Room. You sprint for a few seconds by yourself, unless
you're worn out. In a fight the Run button shows your chance: your speed against theirs, their level, and a bit more each
try. Fail and you lose the turn to a weaker swing. Hunters and packs come after you, hurt as they were. In
practice and the first three fights Run always works.

Nobody chases anyone during lessons, menus, trades or in Safe Rooms, or before three fights are won, and there's a quiet spell after every chase,
fight and defeat (`chases` in `content/stealth.js`).

## Real streets come first
With GPS on somebody is really walking. These are in the code (`js/streets.js`), so a number in `content/`
can only make them gentler:
- Whatever is after you is slower than a stroll **and** slower than you, at any pace. Nobody is caught from behind.
- It stops when you stop. Stand still for a few seconds and it has lost you.
- The clock ends a chase, never the distance, so walking faster or further gains nothing. Speed is never looked at.
- Shy monsters duck down where they are, so there's nothing to run after.
- Being caught starts a fight that waits for you. No first swing for them, no chase afterwards.
- Above the vehicle speed everything stops, as it does for the rest of the game.
- Sneaking is only a switch. For an ambush you stand still for two seconds.
- No line, sound or music tells a real walker to hurry. Keep it that way in `showrunner.js` (`onFoot: true`).

Going back from tapping to GPS is refused while something is after you, so it's no way out of a chase.
`tools/walk_test.mjs` checks these on every step it plays and fails if one breaks.

## How often, now
Average chases in ten minutes, never stopping for a menu (December 25, 2026):

| | Floor 1 | Floor 2 | Floor 3 | Caught |
|---|---|---|---|---|
| Tapping, taking no notice | 5.8 | 5.8 | 5.3 | about 3 in 4 |
| Tapping, getting away | 5.3 | 5.8 | 5.4 | about half |
| Tapping, sneaking everywhere | 4.8 | 5.6 | 4.8 | about 4 in 5 (you're slow) |
| Tapping, sneaking up on things | 2.0 | 0.6 | 1.5 | 12 to 13 ambushes |
| Real walking, taking no notice | 1.6 | 2.2 | 1.8 | about 1 in 3 |
| Real walking, stopping for it | 1.9 | 2.3 | 1.8 | about 1 in 6 |
| Real walking, sneaking everywhere | 1.3 | 1.8 | 0.8 | |
| Real walking, twice as fast | 2.0 | 2.3 | 2.3 | no better, on purpose |

A real walker is never caught from behind. Those caught walked into something that was in front of them.
From `node tools/walk_test.mjs` in the made-up town, 12 walks a row (5 for sneaking while tapping on Floors 1 and 2).
Real streets differ, so go by how it feels: the pause between chases is `chases.betweenSeconds`, and for real walking `street.betweenSeconds`,
in `content/stealth.js`.

## For code
Monsters live on each phone by itself, so a chase never pulls anything onto another player. If monsters are ever
shared, only the phone that owns a monster should run `js/aggro.js` for it.

```js
import * as AGG from './aggro.js';
AGG.peace(30);          // nothing starts a chase for 30 seconds
AGG.forget();           // everybody loses interest now (nothing is announced)
AGG.hunted();           // is something after the player?
AGG.after();            // which monsters
AGG.sneak(true);
```
`m.held` is true while `js/aggro.js` moves a monster; `m.away` while a corner boss is off its corner. Events: `monster.noticed`,
`chase.started`, `chase.lost`, `chase.caught`, `ambush.made`, `run.failed` ([EVENTS.md](EVENTS.md)).

## Where the tempers come from
From summaries of the books (chapter-summaries.com, supersummary.com, read December 2026): urchins and village guards leave you alone unless you start it, circus
lemurs ambush, Mold Lions and Krasue come in groups, dingoes attack as a pack and without warning, berserkers are slow. No source says how the others
behave, so those are our reading of what each creature is.
