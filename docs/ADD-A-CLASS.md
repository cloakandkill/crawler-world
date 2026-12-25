# Add a class or a species

Both are lists: `content/classes.js` and `content/species.js`. They're chosen on arriving at Floor 3,
species first, then class; on Floor 6 a class splits into one of its `later` ones. **The choosing
screen isn't built yet.** It comes with Floor 3; until then this is the list it will read.

Copy an entry and change it:

```js
parcel_courier: { from: 'ours', name: 'Parcel Courier', about: 'Sorry we missed you. We won’t miss you again.',
  gift: { name: 'Signed For', about: 'Finds Loot Boxes on ordinary monsters more often.' },
  likes: ['throw'], leans: ['dexterity', 'constitution'],
  fits: { achievement: ['cardboard_cutout'], weapon: ['throw'] },
  later: [['Next Day', 'Always goes first'], ['Return to Sender', 'Sends one hit a fight straight back']] },
```

| Line | What it does |
|---|---|
| `from` | `'books'` or `'ours'`, so we can tell later |
| `about` | the Showrunner's line on the card |
| `gift` | its first power: a name and one plain sentence. What it *does* gets wired up with Floor 3 |
| `catch` | species only: what it costs you |
| `leans` | the stats it's good at, best first: `strength`, `constitution`, `dexterity`, `intelligence`, `charisma` |
| `stats` | what it adds to the five stats: `{ strength: 2, charisma: 1 }`. How big: [STATS.md](STATS.md#stats-from-a-class-a-species-or-anything-else) |
| `body` | species only, not used yet: how it looks (height, build, ears, tail, horns, skin). It belongs on the same entry, so please add to this file and don't start a second one |
| `likes` | classes only: how its favourite weapons are used (`punch`, `overhead`, `thrust`, `throw`) |
| `fits` | who gets offered it (below) |
| `always: true` | a safe choice that fills up the offer when little else fits |
| `later` | classes only: two or three subclasses, `[name, what changes]` |

## Who is offered what
Everybody sees three suggestions, picked by how they've played. `fits` gives points: two for the way
your weapon is used, one and a half for each achievement you have, for each kind of monster you've
beaten three times, and for a habit (`close`, `clean`, `bold`, `careful`, `loud`; explained at the top of
`content/species.js`). The most points win. `node tools/check.mjs` prints what some made-up players
would be offered, and catches a misspelled achievement, monster or stat.
