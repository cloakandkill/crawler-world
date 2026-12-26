# The fight screen

Your bars, your attacks, and under them one small row: **Run**, **Magic** and **Bag**. Everything you'd change is in
**`content/fight-screen.js`**; the words are explained at the top.

**See it without playing:** open `fight.html`. The fights there never end and never touch anybody's save.

| Add to the address | What you see |
|---|---|
| `?sizes=360x640,412x915` | several phones next to each other |
| `&monster=rage_elemental&level=12` | another monster (names are in `content/monsters.js`) |
| `&weapon=fire_poker` | other attacks (`content/items.js`) |
| `&class=rogue` | the extra attack a class brings |
| `&points=0` | no spells (points in Intelligence) |
| `&bag=0` | nothing to eat or drink |
| `&auto=0` | you tap the rings yourself ([the rings](TIMING.md)) |

## Things you can change
- **The order of the buttons, their names and pictures:** move or edit the lines in `buttons`. Take a line out to hide that button.
- **How big things are:** `sizes`. Keep anything you tap at 44 or more.
- **How much of a list shows:** `lines`. Leave it a bit over a whole number, so a cut-off line shows there's more below.
- **Every word,** also why something can't be used now: `words`.

## What the row does
- **Run** shows your chance, in red under `run.poorBelow`. The chance itself is in `content/stealth.js`, `leave` ([Tempers](TEMPERS.md)).
- **Magic** and **Bag** open a list in place of your attacks; tap again to go back. The number on them is how many you can use right now.
- A list shows your quick slots first (the Bag, [here](BAG.md)) and what you can't use now last, with the reason.
- A new spell (`content/spells.js`) or a new dish (`content/food.js`) shows up by itself.

## The picture makes room
The fight measures where the buttons begin and moves the picture up until the hero's shoes are above them. On a short phone, or with a
very tall monster, it zooms out a little first. `camera.gap` and `camera.widest` tune that.

## For code
| Where | What |
|---|---|
| `js/systems/fight-picks.js` | `picks(f)`: what both lists hold, in order, and why something is off |
| `js/ui/fight-ui.js` | draws it, and tells the stage how much screen is free (`arena.room`) |
| `js/view/arena.js`, `fit` | the camera |
| `css/fight.css` | how it looks. The classes `low` and `two` are taken: the whole bottom part, and the stamina and mana bars |

A new kind of button: add a line to `buttons` with a new `does`, and handle that word in `fight-ui.js` next to `'run'`.
