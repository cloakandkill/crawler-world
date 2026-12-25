# Add a floor

1. Copy `content/floors/01-tutorial.js` to `content/floors/03-over-city.js`.
2. Change `id`, `number`, `name` and `look`.
3. Add it to the list in `content/floors/index.js`, in order.
4. On the floor before it, set `next: 'your_id'`. If that floor still has `comingSoon`, delete
   that line and give it a `boss` and `stairwells`, or nobody can get past it.
5. Run `node tools/check.mjs`.

| Line | What it does |
|---|---|
| `intro` | what the Showrunner says on arrival |
| `levels: [1, 6]` | monster levels; they follow yours inside these limits |
| `timerDays` | days you *play* before the floor closes. Leave out for no timer. What each day brings is in `content/days.js` ([The days of a floor](DAYS.md)): one card for each day |
| `monsters` | who lives here; a bigger number = more often |
| `spawns` | how many at once, how far away, how often a far too strong one (`dareChance`) |
| `fights` | optional: `speed`, `window`, `fakes` make every fight on this floor harder or easier to dodge (1 = normal) |
| `boss` | stands at every Stairwell. For bosses on street corners or on the move, see rules |
| `stairwells`, `safeRooms` | `everyMetres`: about how far apart |
| `stairwells.firstMetres` | how far the nearest Stairwell must be from the floor's first Safe Room, in a straight line. 600 now, and the first one usually ends up 600 to 900 m away. The boss on it moves along. 0 = it may be anywhere. One somebody has already found stays where it is until they start a floor again |
| `stairwells.foundMetres` | a Stairwell counts as found this close (the achievement, the line, the skill) |
| `stairwells.openBesideAfterMetres` | if there's none anywhere nearby, one opens next to you after this much walking |
| `goals` | the to-do line at the top. `done` is an event from [EVENTS.md](EVENTS.md) |
| `comingSoon` | the floor has no way down yet. This text shows once its goals are done (at once if it has none), with a way back up |

## A look of its own
Copy a look in `content/looks.js` (sky, light, fog, a colour for every kind of ground), then
give it two inks in `content/theme.js` under `pairs`: the loud one and the accent. Menus,
buttons and the fight stage follow by themselves. See it at once in [`looks.html`](../looks.html).
`build: 'town'` draws houses, `build: 'maze'` draws walls.

## Rules of its own
What makes a floor *play* differently is a rule block in `js/rules/`. A floor lists the ones it
uses, each with its own numbers:

```js
rules: [
  { use: 'maze', corridorExtraMetres: 4, wallHurts: 3, wallEverySeconds: 25 },
  { use: 'bosses', everyMetres: 420, list: ['fly_tipper', 'gaffer_sprocket'], backAfterHours: 20 },
]
```

| Block | What it does |
|---|---|
| `maze` | extra-tight streets, and walls that cost health |
| `bosses` | bosses on their own street corners |
| `roamers` | mini-bosses that walk the streets and come over when they see you: `{ use: 'roamers', list: ['gerbil_wheel'], ring: [90, 230], speed: 7, sees: 75, waits: 45, backAfterMinutes: 25 }` |
| `settlements` | villages with a gate, a ring of lamps and no monsters inside; the gate leads to a Safe Room with `settlement: true` |

Any block can wait for a later day of the floor: `fromDay: 6`.

What each number means is at the top of its file in `js/rules/`.

A new one is one small file with any of six hooks, added to the list in `js/rules/index.js`:

```js
export default {
  start(g, o) {},            // the floor begins
  tick(g, o) {},             // once a second
  event(g, o, name, facts) {}, // anything from EVENTS.md happened
  draw(g, o, dt) {},         // every frame
  places(g, o, put) {},      // put a door or gate of its own on the map
  end(g, o) {},              // you leave the floor
};
```
`o` is that line from the floor file, and a good place to keep things while the floor runs.

## Safety, on every floor
These live in `content/settings.js` and `js/walk.js`, and no floor can switch them off: the map
pauses above walking speed, walls are only drawings, rooms and Stairwells sit on safe public
spots you can touch from 40 m, every one can be moved, and no timer counts down the last minutes.
