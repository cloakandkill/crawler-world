# Add a monster

## The quick way: a new monster from an existing model
In `content/monsters.js` copy an entry, give it a new name (small letters and underscores), and
change `name`, `colours`, `about` and the numbers. Then put it on a floor: `monsters: { my_monster: 3 }`
in `content/floors/…`. Run `node tools/check.mjs`; it plays 200 test fights with it.

| Line | What it does |
|---|---|
| `health`, `power`, `armour` | at level 1 |
| `growth` | how much each level adds (.24 = 24%) |
| `xp` | what beating it is worth |
| `scale` | bigger or smaller |
| `moves` | on its turn it picks one. `weight` how often, `hurts` how hard (1 = its power), `hits` how many strikes (each needs its own dodge), `windUp` seconds you get to dodge, `tell` the words you see first |
| `dodge` | optional: `speed` 1.2 = swings a fifth faster · `window` .8 = dodges must be more exact · `fake` .25 = a quarter of its rings stop short to fool you · `gap` seconds between the strikes of one attack |
| `glow` | the colour of its sparks |

**A boss** also has `boss: true`, a `level`, a `box` it drops, and maybe `angry`: under some
share of its health it gets faster and says so.

A fair monster: a hero of the same level wins nearly always and keeps 55 to 85% health. A fair
boss: two levels below it you win about half the time, at its own level about 9 in 10.

## How hard dodging is
The starting point for everyone is `fights.dodge` in `content/settings.js`: how exact a tap must be, how
much still gets through on a sloppy one, how much faster each level swings, and from which level
monsters fake. The first three fights anyone has are gentle. A floor can turn it all up or down with
`fights: { speed: 1.1, window: .9, fakes: 1.5 }`. Taps are corrected for the delay of a phone's
screen (`tapDelay`), and Menu > Easy timing does the taps for you.

## A new body
Models are clay recipes in `tools/models/make_models.py`: a body plan (`quad`, `frog`, `biped`…),
sizes, eyes, and a list of parts (`tail:rat`, `ears:mouse`, `claws`…).

1. Copy a recipe in `MONSTERS` there and rename it.
2. `python3 tools/models/make_models.py my_monster` (needs Python 3 with numpy, scipy,
   scikit-image and fast-simplification) writes `models/monsters/my_monster.glb`.
3. Look at it in [`models.html`](../models.html), then set `model: 'my_monster'`.

Colours named `body_c`, `belly`, `accent`, `extra` and `eye` are painted by `content/monsters.js`,
so recolouring never needs a new model. Any `.glb` file works if its parts use those material names.

Keep them ours: funny, a bit sad, made of city things. No creatures from other games or books.
