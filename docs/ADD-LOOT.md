# Add loot

## An item: `content/items.js`
**Weapon:** copy one in `weapons`. `power` is for level 1, Bronze. Three `moves` each:

| Word | Meaning |
|---|---|
| `hurts` | 1 = your power |
| `ring` | seconds until the ring closes. Shorter is harder |
| `rest` | turns before you can use it again. **One move must have `rest: 0`** |
| `hits`, `crit`, `stun`, `guard`, `cost`, `heal` | optional: more strikes, chance of double, chance it loses a turn, share taken off the next hit, share of your health it costs or gives |

`swing` is how it's used: `punch`, `overhead`, `thrust` or `throw`.

**Armour:** copy one in `armour`; `slot` is `head`, `body`, `back` or `hands`.
**Snack:** copy one in `snacks`; `heals: .4` gives back 40%.

`model` is a file in `models/props`. No model yet? Use an existing one with another `main` colour.
New ones are recipes in `tools/models/make_models.py`; metal parts take the colour of the tier.
A new item is in every box at once.

Boxes can be carried anywhere but open only in a Safe Room, on the bench.

## A Loot Box: `content/loot-boxes.js`
```js
bronze: { items: 2, from: { weapon: 4, armour: 4, snack: 5 }, better: .08 },
```
Two items; weapon, armour and snack in proportion 4 : 4 : 5; and an 8% chance that an item comes
out a tier higher. `luckyAfter: 8` promises a better item at the latest every eighth box.

A new kind of box is a new entry in `boxes`. Boxes are given by achievements
(`box: ['adventurer', 'gold']`), by bosses, by viewers (`patronBoxAt` in `content/viewers.js`)
and by ordinary monsters now and then (`boxChance` in `content/settings.js`).

Run `node tools/check.mjs`: it opens each box 10,000 times and prints what came out.
The very first box always holds a weapon and something to wear, so nobody starts empty-handed.
