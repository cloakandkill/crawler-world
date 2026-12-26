# The Bag

Tabs, sorting, quick slots and selling prices are in **`content/bag.js`**; the words are explained at the top. What an item *is* lives in
`content/items.js` ([Add loot](ADD-LOOT.md)).

## How it works
- **No limit.** It takes everything and keeps it for ever, as in the books. There's no second storage in Safe Rooms, because with a bag
  that never fills it would have nothing to do. (A guild's shared chest is different: that's for giving things to others.)
- **Tabs:** All, New, one for each place on your body, Snacks, Favorites and Worthless garbage. New, Favorites and garbage only show when
  they hold something. Things that are the same in every way share a tile with a ×number.
- **The bar under the tabs** stays on screen while you scroll: how it's sorted, turn it round, filter, search.
- **Sorting:** best, upgrade, newest, rarity, level, type, name, sell value, damage, armor and each stat. Only orders that mean
  something in the open tab are offered. Every tab remembers its own. Sort by a stat, level, sell value or upgrade and the tiles show it.
- **Filters:** better than worn, near my level, gives stats, magic, one of a kind, no catch, and any tiers. They stay on while you change tabs and are off next time you
  open the bag. What's on shows above the things; tap one to take it off.
- **Search** looks at names, tiers, places on the body and stats: `gold hat`, `strength`. All the words have to fit.
- **Nothing in the game is locked by level.** "Near my level" only hides old, low things: `within` says how many levels below you is
  still fine.
- **Comparing:** tap a thing to see what would change if you wore it: damage, armor, health, stamina, mana and each stat. Tap an empty place
  under Wearing to see what fits there.
- **Favorite:** can't be sold, tossed, marked as garbage, traded or put in the guild chest until you take the heart off.
- **Garbage:** leaves the other tabs. One button marks everything that's no better than what you wear. Sell or toss it all at once.
- **Magic:** a badge on the tile says which kind, with a red `!` when there's a catch. The card shows every effect, and the catch in a red box above
  the button. Magic things never count as "worse", so the garbage button leaves them alone.
- **Selling:** in a Safe Room, for gold, better with Charisma. Only with online play on, because gold is spent on guilds and trades.
- **Quick slots:** five, for spells, food and potions. In a fight they come first when you open Magic or Bag ([Fight screen](FIGHT-SCREEN.md)). (The books have ten; five fit a thumb.) They fill themselves until you
  change one; **Fill for me** goes back to that.

## Add something
**A tab:** a line in `tabs`. `show` can be `gear`, `new`, `loved`, `junk`, `snacks`, `odd` (junk from Fan Boxes, [FAN-BOXES.md](FAN-BOXES.md)), `weapon`, `head`, `body`, `back`, `hands`, `legs` or `extra`.
```js
{ id: 'hats', name: 'Hats', show: 'head' },
```
**More quick slots:** `quick: 6`. **Other prices:** `sell`. **A new kind of food:** see [STATS.md](STATS.md#food-drink-and-boosts); it shows up by itself.

**A new order in the sort menu:** copy a line of `sorts` in `content/bag.js`. A new stat needs only
`{ id: 'luck', name: 'Luck', by: 'stat:luck', words: ['Most Luck', 'Least Luck'] }`. Move lines to change the menu's order; delete one
to drop it.

**What a tab starts with:** `sort: 'new'` on the tab.

**A new filter:** a line in `filters`. A kind of `by` or `test` that isn't there yet is one line in `BY` or `TEST` in
`js/systems/bag.js`. `node tools/check.mjs` tells you when a word doesn't exist.

## For code
`S.bag` is still a plain list of `{ id, kind, item, tier, level, floor }`, with three marks: `isNew`, `loved`, `junk`. Things that change hands
(trades, the chest) travel as item, tier, level and their magic (`fx`), so marks stay behind. Magic: [MAGIC-GEAR.md](MAGIC-GEAR.md).

| Call in `js/systems/bag.js` | What |
|---|---|
| `inTab(show)`, `piles(show, { sort, flip, filter })` | what's in a tab · the same, stacked and sorted |
| `sortOf(tab)`, `setSort(tab, id, flip)`, `sortsFor(show)` | how a tab is sorted · change it · the orders it offers |
| `noFilter()`, `passes(list, filter)` | `{ on: ['better'], tiers: ['gold'], text: 'club' }` · the things that fit |
| `sell(ids)`, `price(ids)`, `tossAll(ids)` | skip favorites and anything you're wearing |
| `love(id, true)`, `junk(ids, true)`, `worse()` | marks · ids that are no better than what you wear |
| `quick()`, `setQuick(i, 'snack:flat_cola')` | the quick slots |

An online save holds about 9,000 things before Firebase's limit; everything else has room for more.
