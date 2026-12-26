# Add a monster

## The quick way: a new monster from an existing model
In `content/monsters.js` copy an entry, give it a new name (small letters and underscores), and
change `name`, `colours`, `about` and the numbers. Then put it on a floor: `monsters: { my_monster: 3 }`
in `content/floors/…`. Run `node tools/check.mjs`; it plays 200 test fights with it.

| Line | What it does |
|---|---|
| `health`, `power`, `armour` | at level 1. `power` is also what your armor is measured against ([STATS.md](STATS.md#armor)), so more power gets through armor better |
| `growth` | how much each level adds (.24 = 24%) |
| `xp` | what beating it is worth |
| `scale` | bigger or smaller |
| `moves` | on its turn it picks one. `weight` how often, `hurts` how hard (1 = its power), `hits` how many strikes (each needs its own dodge), `windUp` seconds you get to dodge, `tell` the words you see first |
| `dodge` | optional: `speed` 1.2 = swings a fifth faster · `window` .8 = dodges must be more exact · `fake` .25 = a quarter of its rings stop short to fool you · `gap` seconds between the strikes of one attack |
| `glow` | the colour of its sparks |
| `levels` | optional: `[2, 4]` = only turns up at those levels. Without it, any level the floor allows |

**How it behaves on the map** (chases you, runs, minds its own business) is one word in `content/tempers.js`:
[Tempers and sneaking](TEMPERS.md). Leave it out and it minds its own business.

**A boss** also has `boss: true`, a `level`, a `tier` (`neighbourhood`, `borough`, `city`…), a `box` it drops, and maybe `angry`: under some
share of its health it gets faster and says so.

It stands at a floor's Stairwells (`boss:` in the floor file) or on a street corner of its own: add it to a
`{ use: 'bosses', everyMetres: 420, list: ['my_boss'] }` line in the floor's `rules`. `everyMetres` is about how
far apart, `backAfterHours` how long a beaten corner stays empty. Beating a `borough` boss or bigger also opens
the Stairwells.

A fair monster: a hero of the same level wins nearly always and keeps 55 to 85% health. A fair
boss: two levels below it you win about half the time, at its own level about 9 in 10.

## How hard dodging is
How exact a tap must be is the same for attacks and dodges: [the rings](TIMING.md). `window` in a monster's
`dodge` makes the target thicker or thinner, so players see it. `fights.dodge` in `content/settings.js` has the
rest: how much still gets through on a sloppy tap, how much faster each level swings, and from which level
monsters fake. The first three fights anyone has are gentle. A floor can turn it all up or down with
`fights: { speed: 1.1, window: .9, fakes: 1.5 }`. Taps are corrected for the delay of a phone's
screen (`tapDelay`), and Menu > Easy timing does the taps for you.

## A new body
Models are clay recipes in `tools/models/make_models.py` and `tools/models/floor1.py` (Floor 2: `floor2.py`, and so on): a body plan (`quad`, `frog`, `biped`…),
sizes, eyes, and a list of parts (`tail:rat`, `ears:mouse`, `claws`…).

1. Copy a recipe in `MONSTERS` in `floor1.py` and rename it. `extra: 'goblin'` runs the function `x_goblin` below
   it, for hats, weapons and other bits of its own.
2. `python3 tools/models/make_models.py my_monster` (needs Python 3 with numpy, scipy,
   scikit-image and fast-simplification) writes `models/monsters/my_monster.glb`.
3. Look at it: `node tools/preview.mjs my_monster --clip Attack --t .5` writes `preview.png`, and
   `--fight my_monster` shows it as big as in a fight. [`models.html`](../models.html) is the real thing. Then set
   `model: 'my_monster'`.

Colours named `body_c`, `belly`, `accent`, `extra` and `eye` are painted by `content/monsters.js`,
so recolouring never needs a new model. Any `.glb` file works if its parts use those material names.

Keep them funny, a bit sad, made of city things. Kinds from the Dungeon Crawler Carl books go on the floor and
levels the books have them ([the list](CREATURES.md)); how they look and what they say is always our own, and
the books' named characters stay in the books.
