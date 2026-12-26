# The rings: Perfect, Good, OK, Miss

Every attack, dodge, duel and party boss uses the same two rings: a still **target** and a **moving** ring that closes on it.
A tap is worth how far the two overlap at that moment. They are drawn exactly as thick as the sum uses, so what you see is what you get.

| Result | What you see | An attack does | A strike at you does |
|---|---|---|---|
| **Perfect** | the moving ring lies mostly on the target (it turns green) | 150% | nothing |
| **Good** | the two still touch | 112% | 60% |
| **OK** | a small gap, inside or outside | 85% | 85% |
| **Miss** | further off, or no tap | nothing, and no stun | everything |

Too early and too late count the same. After a tap the ring stops where you hit it, in the color of the result, and says Early or Late.

## Change it
All of it is in `content/settings.js`, `fights`:

| To | Change |
|---|---|
| make Perfect easier or harder everywhere | `rings.mostly`: the share of the moving ring that must lie on the target (.5 is easier, .8 is harder) |
| make everything easier or harder, and see it | `rings.target`: a thicker or thinner target |
| allow bigger gaps before a miss | `rings.near` |
| make one attack harder | its `ring` in `content/items.js`, `spells.js` or `classes.js`: fewer seconds, so the ring moves faster |
| make dodging harder | `rings.dodge.speed`: a faster ring gives less time around the moment |
| make one monster harder | `dodge: { window: .9, speed: 1.1 }` in `content/monsters.js`: a thinner target, and quicker swings |
| make a whole floor harder | `fights: { window: .95 }` in the floor's file |
| change what a result is worth | `hit` for your attacks, `dodge.takes` for theirs |
| be kinder to beginners | `rings.early` for attacks, `dodge.gentle` for dodges |

Dexterity makes the dodge target thicker by itself. **Easy timing** in the menu taps for you, always a Good.

`node tools/check.mjs` stops you when the numbers don't fit together, and prints how many milliseconds each result comes to.

**Try it:** open `fight.html?auto=0` and tap the rings yourself. `&monster=...&level=...` picks who you dodge ([more](FIGHT-SCREEN.md)).

## For code
| Where | What |
|---|---|
| `js/timing.js` | the whole sum: `bands(wide)`, `judge(distance, wide)`, `grade`, `gradeDodge`, `dodgeRing` |
| `js/ui/fight-ui.js`, `ring` | draws it and hears the tap (`fights.tapDelay` makes up for the phone's own delay) |
| `js/fight.js`, `js/social/duel.js` | use the result |
| `pretend(sd)` in `js/timing.js` | the made-up player in the checker and the balance tests. `sd` is how many seconds their taps are out: .13 is ordinary, .06 is sharp |

A new kind of tap: call `ui.ring({ kind: 'strike', seconds, label, wide })` and give the answer to `grade(answer, wide)`. Give both the same `wide`,
or the picture and the result drift apart.
