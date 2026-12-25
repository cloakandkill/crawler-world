# Food and drink: change what the keepers sell

Tap the keeper in any Safe Room and their counter opens. Everything on it is in one file,
**`content/food.js`**: dishes, prices, menus, daily specials and what the keepers say.

See all of it without playing: [`food.html`](../food.html) (every dish, every menu, the specials for the
next two weeks). See the food standing in a room: [`rooms.html`](../rooms.html); tap the keeper there and a dish is served.

## Change a price or what a dish does
Find it under `ITEMS` and change the number.

```js
cone_of_chips: { name: 'Cone of Chips', kind: 'food', price: 8, heals: .3, look: { draw: 'cone', main: '#ffcf4a' }, about: 'Wrapped in tomorrow’s news. Don’t read it.' },
```

| Word | What it does |
|---|---|
| `kind` | `'food'` or `'drink'`: the button says Eat or Drink |
| `price` | gold on Floor 1. Each floor down adds `RULES.perFloor` (a tenth) |
| `heals`, `stamina`, `mana` | the share of the bar it gives back: `.3` = 30%, `1` = all of it |
| `boost` | `{ minutes: 10, stats: { strength: 4 } }`. What a point does: [STATS.md](STATS.md) |
| `hereOnly: true` | eaten at the counter, never carried. Make these cheaper: nobody can save ten for a boss |
| `look` | the picture, see below |

## Add a dish
1. Copy a line in `ITEMS`, give it a new id (letters and `_`), change the words and numbers.
2. Put the id in a menu: `sells` = always there, `specials` = takes its turn as today's special.
3. Run `node tools/check.mjs`. It finds typos and says when a price is far from what the dish is worth.

**Never rename or delete an id.** Somebody may have one in their bag. To stop selling it, take it off the menus.

### Its picture
Dishes are drawn by code, so there is no picture to make. `draw` picks a shape and up to three colours paint it:

`mug` `cup` `glass` `slush` `can` `bottle` `carton` `potion` · `bowl` `plate` `fryup` `cone` `popcorn` `nachos` `wings` ·
`bun` `dog` `sandwich` `toast` `pasty` `egg` · `bar` `bag` `tin` `biscuit` `sweet` `cake`

`steam: true` makes it hot. A new shape is one line of SVG in `js/view/food-art.js`; the top of that file says how.
The same picture is used on the menu, on the counter and on the vending machine.

## Add or change a menu
`MENUS` has one entry per room, with the same key as in `content/safe-rooms.js`.

| Line | What it is |
|---|---|
| `title` | the small heading over the list |
| `sells`, `specials` | ids of dishes. Give a room three specials or more |
| `counter` | where food stands in the room, `[left-right, height, back-front]`. The first spot is for today's special |
| `lines` | what the keeper says: `hello` (first visit), `back`, `buy`, `eat`, `broke`, `full`, `gone`. Two or three each, under 95 letters |

`EVERYWHERE` is what every room sells. A room without a menu sells only that.

## The rules
All at the top of the file, in `RULES`:

- **Today's special** changes at midnight and is the same for every player on that date. It is `specialOff` cheaper, and
  one player can buy `specialsADay` of it. Rooms of the same kind have the same special.
- **One food boost at a time.** A new one takes the old one's place. The counter says which is running.
- **Take-away:** a keeper sells until you carry `carryMost` of a dish. Loot Boxes can still give you more.
- **The free drink** is separate: `gives` in `content/safe-rooms.js`, once a day at each door.

## Are the prices right?
Food should be worth buying and resting should still matter. `node tools/check.mjs` plays the fights and prints this
(December 25, 2026):

```
Floor 1      a fight pays   fights a level   gold a level   a fight takes          to eat the health back: at the counter / take-away
  level 1          10 gold           1.4              24     21% health, 8% stamina     4 gold (40% of the pay) / 5 gold (53%)
  level 2          11 gold           3.1              43     17% health, 8% stamina     3 gold (29% of the pay) / 4 gold (38%)
  level 3          12 gold           4.2              58     26% health, 9% stamina     5 gold (41% of the pay) / 6 gold (54%)
  level 5          14 gold           5.9              90    27% health, 11% stamina     5 gold (36% of the pay) / 7 gold (48%)
  level 7          16 gold           8.5             142    19% health, 10% stamina     4 gold (23% of the pay) / 5 gold (30%)
Floor 2      a fight pays   fights a level   gold a level   a fight takes          to eat the health back: at the counter / take-away
  level 5          14 gold           4.8              75    43% health, 13% stamina     9 gold (63% of the pay) / 11 gold (84%)
  level 7          16 gold           5.5              95    43% health, 14% stamina     9 gold (55% of the pay) / 11 gold (73%)
  level 9          18 gold           6.5             124    42% health, 15% stamina     8 gold (48% of the pay) / 11 gold (64%)
  level 11         20 gold           6.4             135    41% health, 16% stamina     8 gold (41% of the pay) / 11 gold (55%)
Floor 3      a fight pays   fights a level   gold a level   a fight takes          to eat the health back: at the counter / take-away
  level 9          18 gold           4.7              92    42% health, 16% stamina     9 gold (51% of the pay) / 12 gold (68%)
  level 12         21 gold           4.5             103    41% health, 17% stamina     9 gold (43% of the pay) / 12 gold (57%)
  level 15         24 gold           3.8              99    42% health, 21% stamina     9 gold (39% of the pay) / 12 gold (52%)
```
Aim for about a quarter to three quarters of a fight's pay to eat back what the fight took (the first fights on Floor 2 cost a bit more).
The numbers move a little each time, because the fights are really rolled. The checker complains when a meal costs more
than the fight paid, and warns when food gets so cheap that nobody needs a chair. What a fight pays is in `content/gold.js`.

In a fight a snack takes your turn, so food helps with a boss but doesn't win it alone. A middling player at level 5 beats The Rent
Collector (level 7) about 52 times in 100 with no food, 76 with three Cones of Chips and 82 with ten.

## For code
| | |
|---|---|
| `js/systems/food.js` | `menu(room)`, `special(room)`, `price(room, id)`, `buy(room, id, { n, here })`, `useful(id)`, `effects(id)`, `boostNow()` |
| `js/ui/shop.js` | the screen. `SHOP_TABS.push({ id, label, draw })` adds a tab, for example for selling gear |
| `js/view/stall.js` | food on the counter, the serving, the trolley and the vending machine |
| `css/shop.css` | how it looks |

Every dish is added to `ITEMS.snacks` when the game loads (`shop: true` = never in a Loot Box), so the bag, the quick slots and fights know it.
What eating does is `ST.eat` in `js/core/stats.js`. Buying takes the gold and gives the food in one step before saving, so
a reload in the middle can't lose one or double the other. It announces `food.bought`.

## From the books, and what we changed
In the *Dungeon Crawler Carl* books many safe rooms have somebody who runs them (manatoastmedia.com, dungeoncrawlercarl.nl). They cook
for whoever comes in, some of it free, and what's on offer differs from place to place (manatoastmedia.com only). A dish of the day,
and coffee against tiredness, come from the house rules of a fan-made tabletop companion (dungeoncrawlercompanion.com), not the books.
The dishes, prices, keepers and lines here are ours.
