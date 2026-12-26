# Magic gear

Four kinds, each with its own badge in the Bag:

| Badge | What | Where |
|---|---|---|
| Enchanted (spark) | powers and sometimes a catch, rolled at random on ordinary gear when the box opens | `content/rolls.js` |
| Picked for you (heart) | rolled too, but chosen by how this player plays, with a line that says why | `content/rolls.js`, `forYou` |
| Signature piece (star) | ours: built by hand around one trick, power and catch made for each other | `content/uniques.js` |
| Unique (crown) | the books' own pieces, with their names and effects fitted to our fights | `content/uniques.js`, list in [UNIQUES-FROM-THE-BOOKS.md](UNIQUES-FROM-THE-BOOKS.md) |

They're all made of the same **effects**: `content/effects.js`. **Look at everything without playing: [`magic.html`](../magic.html).** After any
change run `node tools/check.mjs`. It opens 20,000 of each box, fights with every effect and every piece, and tries the worst drawbacks together.

## Add an effect or a drawback: `content/effects.js`
```js
squeaky: { catch: 1, name: 'Squeaky', before: 'Squeaky', icon: 'foot',
  about: 'Squeaks at every step. Monsters hear you from {heard} further.',
  does: { heard: 1.7 },
  shows: [{ do: 'words', say: ['squeak', 'eek'], sound: 'squeak', step: true }] },
```
- **`does`** is built from *pieces*: `thorns`, `dodge`, `gold`, `freeze`, `heard` … Every one is explained in `PIECES`, `js/systems/gifts.js`. Species
  and classes use the same ones. `1.3` means 30% more, `.8` means 20% less; chances and shares are `.1` for 10%.
- **`{heard}`** in `about` shows the number, so a stronger roll says a bigger one. Write "more", "less" or "further" yourself.
- **`catch: 1`, `2` or `3`** makes it a drawback, and says how heavy. A heavier one makes the powers beside it stronger.
- **`before` and `after`** are its bit of a rolled name: *Squeaky* Rubber Boots of *Spite*.
- **`stats: { charisma: -2 }`** adds or takes stats. **`when`** makes it work only at times: `{ empty: ['weapon'] }`, `{ swing: 'throw' }`, `{ night: true }`.
- **`only: true`** keeps it out of random rolls, for named pieces.

That's all: it's in the boxes, the Bag, the fights and the checker by itself.

### What it looks like: `shows`
| `do` | What | Options |
|---|---|---|
| `words` | little words float up | `say`, `every` (seconds) or `step: true`, `sound`, `hop`, `soft` |
| `cloud` | your own rain cloud | |
| `follow` | something walks behind you | `model`, `n`, `sound` |
| `head`, `size` | a bigger head · a bigger or smaller you | `size` · `k` |
| `grow` | bigger with each win in a row | `each` |
| `backwards`, `lift` | you walk backwards · you float | `up` |
| `orbit` | things circle you | `model`, `n` |
| `sparks`, `puffs` | glowing bits · smoke | `colour`, `small` |
| `notes`, `coins`, `stomp`, `prints`, `confetti` | what they say | |

A new one is an entry in `SHOWS`, `js/view/oddities.js`. At most four effects show at once, drawbacks first. Models are small recipes in
`tools/models/gear.py`. Players can turn the show off (Menu, **Silly magic**); the effects stay.

### Rules for a good drawback
Funny first, playable always. It may cost damage, dodging, stealth, gold or dignity. It may **not** hide the map or the controls, make walking outside
less safe, reward hurrying, or make a fight hopeless. Nobody can wear more than `mostCatches` (3) at once; the Bag says so and stops the fourth.

## Add a one of a kind piece: `content/uniques.js`
Start from a way of playing, not from a list of bonuses: *what would somebody do differently with this on?* Then find one power that
rewards it and one catch that makes it funny, best of all when the catch feeds the power (the Squeakers bring monsters to you, and hurt what comes to you).
```js
squeakers: { name: 'The Squeakers', slot: 'legs', from: 'ours', tier: 'gold', effects: ['bait', 'squeaky'],
  find: { floor: 1, boss: 'gaffer_sprocket' }, armour: 2.4, stats: { dexterity: 1 },
  model: 'boot', main: '#ffd21a', icon: 'foot', about: '…', play: 'Stroll about, let them come running, then hit them for it.' },
```
| Word | Meaning |
|---|---|
| `find` | from which floor, and whose box. Its boss's box holds one of ours about one time in seven, and for certain by the seventh. (Rare on purpose: these are Gold or better, and Bronze is what you get. The odds of everything else: LOOT-ODDS.md.) Without a boss it can be in any box, rarely |
| `play` | one line on how to use it, shown on its card |
| `cursed: true` | won't come off until a Safe Room keeper lifts the curse (free, tab **Curses**) |
| `fleeting: true` | turns to dust when taken off |
| `bone`, `wear` | where it hangs and how it sits: `[[x, y, z], [turn, turn, turn], size]`. Look: `node tools/hero/gear.mjs --gear squeakers` ([HEROES.md](HEROES.md)) |
| `garment` | `boots`, `plate`, `crown` … what it replaces on the hero |
| `look` | which clothes it turns into, with colours: [Gear as clothes](HEROES.md#gear-as-clothes). `wear` and `bone` only count for things without a shape there |

You never find a second one of a piece you own.

## Something that follows you to later floors: `MARKS`
At the bottom of `content/effects.js`. An effect with `mark: 'blood_heir'` leaves that mark the first time the piece is worn. It stays in the save for good, whatever
you wear later, shows on the Stats screen with the floor where it's `due`, and can have its own small `does`. The code for a floor asks `S.marks.blood_heir`. The
Bag warns with `warn` and wants a second tap.

## What boxes roll: `content/rolls.js`
`tiers` says for each tier how often gear is enchanted, how many powers, how often there's a catch and how strong. `catchPays` is how much stronger a catch makes the rest.
`wild` is the rare one where everything goes too far. `places` and `notTogether` keep nonsense out (two sizes at once, squeaky silent boots).
A roll is written on the item when the box opens, so reloading changes nothing.

**Gear picked for you**: a line of `forYou.lines`. `need` looks at things already in the save, `want` says what comes out, `why` is what the player reads:
```js
{ id: 'runner', need: { fled: '>=6' }, want: { powers: ['exit', 'legs'], slot: 'legs' }, weight: 2,
  why: 'You leave early. This helps you leave earlier.' },
```
One in six is picked for somebody else on purpose, so there are still surprises. Never change an `id` that's live.

## For code
| Call in `js/systems/magic.js` | What |
|---|---|
| `effectsOf(item)`, `powers`, `catches`, `kindOf`, `nameOf(item)` | what's on it, and its full name. Always use `nameOf`, not the name in `items.js` |
| `say(effect)` | its words, with the right numbers |
| `blocked(item)` | `null`, or why it can't go on (`cursed`, `tooMany`). `LT.equip` answers `false` then |
| `liftCurse(id)`, `cursedWorn()`, `marks()` | curses and marks |
| `showing()` | the effect ids others see |
| `travels(item)`, `tidy(data)` | what leaves with a trade, and what's believed on arrival |

An item keeps `fx: ['spite:1.2', 'squeaky']` (the effect and its strength), `pick` (its line in `forYou`), `wild` and `lifted`. All are optional, so old saves are fine.
Friends get the ids of what you wear and of what shows, inside `look` (`js/social/host.js`), so the Firebase rules are unchanged.
**Never rename or delete an effect, piece or `pick` id**: somebody may be wearing it.
