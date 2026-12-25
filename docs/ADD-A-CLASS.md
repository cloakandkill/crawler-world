# Add a class or a species

Both are lists: `content/classes.js` and `content/species.js`. On arriving at Floor 3 you meet Constance in
the first Safe Room and choose a species, then a class. You can go back to her and choose again while you're
on Floor 3. On Floor 6 a class will split into one of its `later` ones (not built yet).

**Look at the screens without playing:** open [`careers.html`](../careers.html), pick who is asking and what
they carry. Nothing there is saved.

Copy an entry and change it:

```js
parcel_courier: { from: 'ours', name: 'Parcel Courier', about: 'Sorry we missed you. We won’t miss you again.',
  pic: 'xistera', ink: 'amber',
  gift: { name: 'Signed For', about: 'Finds Loot Boxes on ordinary monsters more often.', does: { boxChance: .12 } },
  likes: ['throw'], leans: ['dexterity', 'constitution'], stats: { dexterity: 2, constitution: 1 },
  fits: { achievement: ['cardboard_cutout'], weapon: ['throw'] },
  later: [['Next Day', 'Always goes first'], ['Return to Sender', 'Sends one hit a fight straight back']] },
```

| Line | What it does |
|---|---|
| `from` | `'books'` or `'ours'`, so we can tell later |
| `about` | the Showrunner's line on the card |
| `pic` or `icon`, `ink` | the picture on the card: a thing from `content/items.js`, or an icon from `js/ui/icons.js`; and the colour behind it |
| `gift` | its first power: a name, one plain sentence, and `does`, what really happens (below) |
| `catch` | species only: what it costs you |
| `leans` | the stats it's good at, best first: `strength`, `constitution`, `dexterity`, `intelligence`, `charisma` |
| `stats` | what it adds to the five stats: `{ strength: 2, charisma: 1 }`. How big: [STATS.md](STATS.md#stats-from-a-class-a-species-or-anything-else) |
| `body` | species only, not used yet: how it looks (height, build, ears, tail, horns, skin). It belongs on the same entry, so please add to this file and don't start a second one |
| `likes` | classes only: how its favourite weapons are used (`punch`, `overhead`, `thrust`, `throw`). They do 10% more; the number is `classes.likedWeapon` in `content/settings.js` |
| `fits` | who gets offered it (below) |
| `always: true` | a safe choice that fills up the offer when little else fits |
| `later` | classes only: two or three subclasses, `[name, what changes]` |

## What a power does
`does` is made of ready-made pieces; one is enough, two or three is a lot. The list with an explanation of each
is `PIECES` at the top of `js/systems/gifts.js`. Some of them:

| Piece | Example | Meaning |
|---|---|---|
| `firstHit`, `afterDodge`, `explosives` | `firstHit: 1.6` | that hit does 1.6 times as much |
| `lastStand`, `toughLow` | `.6` | up to 60% more damage (or less taken) as your health runs out |
| `swing`, `against` | `{ thrust: 1.2 }` · `[{ who: ['scatterer'], times: 1.5 }]` | better with a kind of weapon, or against some monsters |
| `thorns`, `freeze`, `daydream`, `echo` | `.12` | a share or a chance: 12% |
| `move` | `{ id, name, about, hurts, ring, rest }` | a move of its own in every fight, written like a weapon's |
| `viewers`, `xp`, `rest`, `sees`, `healing` | `1.3` | 30% more |
| `noFakes`, `walls`, `keepReady`, `borrow` | `true` | on |

A new kind of piece is one line in `PIECES`, then `fx().yourpiece` where it should count.

`node tools/check.mjs` plays every species and class through the same two fights and prints how they did, so you
can see at once when one is hopeless or far too good.

**How a species looks** goes in `body`, on the same entry in `content/species.js`.

## Who is offered what
Everybody sees three suggestions, picked by how they've played. `fits` gives points: two for the way
your weapon is used, one and a half for each achievement you have, for each kind of monster you've
beaten three times, and for a habit (`close`, `clean`, `bold`, `careful`, `loud`; explained at the top of
`content/species.js`). The most points win. `node tools/check.mjs` prints what some made-up players
would be offered, and catches a misspelled achievement, monster or stat.
