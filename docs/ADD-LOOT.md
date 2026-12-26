# Add loot

## An item: `content/items.js`
**Weapon:** copy one in `weapons`. `power` is for level 1, Bronze: 5 for a plain one ([the list](LOOT-ODDS.md#which-items-are-which-tier)), then `node tools/balance_items.mjs`. Three `moves` each:

| Word | Meaning |
|---|---|
| `hurts` | 1 = your power |
| `ring` | seconds until the ring closes. Shorter is harder ([the rings](TIMING.md)) |
| `rest` | turns before you can use it again. **One move must have `rest: 0`** |
| `hits`, `crit`, `stun`, `guard`, `cost`, `heal` | optional: more strikes, chance of double, chance it loses a turn, share taken off the next hit, share of your health it costs or gives |

`swing` is how it's used: `punch`, `overhead`, `thrust` or `throw`.

A weapon with `ammo: 'pebble'` throws that model instead of itself; `boom: true` makes it land with a bang.

**Armour:** copy one in `armour`; `slot` is `head`, `body`, `back`, `hands`, `legs` or `extra` (rings, belts, badges).
`arm: 'L'` puts it on one arm (a shield); `bone: 'belt'` says what an extra hangs on. `garment` says what kind of
clothing it is, and the player is dressed in it in place of their own. `look` picks the exact shape and colours: [Gear as clothes](HEROES.md#gear-as-clothes).
**Magic:** `effects: ['spite']` gives every one of them an effect. Effects, drawbacks, one of a kind pieces and what boxes roll at random:
[Magic gear](MAGIC-GEAR.md).
**Stats:** `stats: { strength: 1 }` on a weapon or armour adds to the wearer's stats, more at higher tiers ([STATS.md](STATS.md)).
**Snack:** copy one in `snacks`; `heals: .4` gives back 40% (`stamina`, `mana` and a timed `boost` work too, see [STATS.md](STATS.md)), `chance` is how often it's in a box of each tier.
Food and drink that keepers sell is in `content/food.js`: [Food and drink](ADD-FOOD.md).

**Where it turns up.** With nothing else said, a new item is Bronze and in every box at once. Two optional lines hold it back
(which tier fits what: [Loot odds](LOOT-ODDS.md)):
`floor: 2` = not before Floor 2. `tier: 'gold'` = only ever as a Gold item or better (about one weapon in three
from a Gold box is one of these, so they feel special).

**If it sits badly on the hero:** `hold: [[x, y, z], [turn, turn, turn], size]` for a weapon, `wear:` with the same
three for armour ([where they're measured from](HEROES.md#gear-hold-and-wear-in-contentitemsjs)). See it without starting the game:
`node tools/hero/shot.mjs --gear goblin_club+cone_helm` writes `hero.png`.

`model` is a file in `models/props`. No model yet? Use an existing one with another `main` colour.
New ones are recipes in `tools/models/gear.py`: one short function of boxes, balls, rods and rings per item,
explained at the top of the file. Metal parts take the colour of the tier. Build and look:
```
python3 tools/models/make_models.py goblin_club
node tools/preview.mjs goblin_club --tier gold
```
**Never rename or delete an item's id.** Somebody may have one in their bag.

Boxes can be carried anywhere but open only in a Safe Room, on the bench. That holds for every kind, Fan Boxes too:
`LOCK` in `js/systems/loot.js` is the one door they all go through.

## A Loot Box: `content/loot-boxes.js`
```js
bronze: { items: 2, from: { weapon: 4, armour: 5, snack: 6 }, better: .03 },
```
Two items; weapon, armour and snack in proportion 4 : 5 : 6; and a 3% chance that an item comes
out a tier higher. `luckyAfter: 12` promises a better item at the latest every twelfth box.

How rare each tier is, and why: [Loot odds](LOOT-ODDS.md). Keep nearly everything Bronze.

A new kind of box is a new entry in `boxes`. Boxes are given by achievements
(`box: ['adventurer', 'gold']`), by bosses, by viewers (`patronBoxAt` in `content/viewers.js`)
and by ordinary monsters now and then (`boxChance` in `content/settings.js`, their tiers in `dropped`).

Run `node tools/check.mjs`: it opens each box 10,000 times and prints what came out.
The very first box always holds a weapon and something to wear, so nobody starts empty-handed.
