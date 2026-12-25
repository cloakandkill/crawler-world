# The Bag

Tabs, sorting, quick slots and selling prices are in **`content/bag.js`**; the words are explained at the top. What an item *is* lives in
`content/items.js` ([Add loot](ADD-LOOT.md)).

## How it works
- **No limit.** It takes everything and keeps it for ever, as in the books. There's no second storage in Safe Rooms, because with a bag
  that never fills it would have nothing to do. (A guild's shared chest is different: that's for giving things to others.)
- **Tabs:** All, New, one for each place on your body, Snacks, Favorites and Worthless garbage. New, Favorites and garbage only show when
  they hold something. Things that are the same in every way share a tile with a ×number.
- **Sorting:** best, newest, rarest, level, name. **Better than worn** hides the rest.
- **Comparing:** tap a thing to see what would change if you wore it: damage, armor, health, stamina, mana and each stat. Tap an empty place
  under Wearing to see what fits there.
- **Favorite:** can't be sold, tossed, marked as garbage, traded or put in the guild chest until you take the heart off.
- **Garbage:** leaves the other tabs. One button marks everything that's no better than what you wear. Sell or toss it all at once.
- **Selling:** in a Safe Room, for gold, better with Charisma. Only with online play on, because gold is spent on guilds and trades.
- **Quick slots:** five, for spells, food and potions, used in a fight. (The books have ten; five fit a thumb.) They fill themselves until you
  change one; **Fill for me** goes back to that.

## Add something
**A tab:** a line in `tabs`. `show` can be `gear`, `new`, `loved`, `junk`, `snacks`, `weapon`, `head`, `body`, `back` or `hands`.
```js
{ id: 'hats', name: 'Hats', show: 'head' },
```
**More quick slots:** `quick: 6`. **Other prices:** `sell`. **A new kind of food:** see [STATS.md](STATS.md#food-drink-and-boosts); it shows up by itself.

**A new way to sort or filter:** `SORT` and `IN` in `js/systems/bag.js`.

## For code
`S.bag` is still a plain list of `{ id, kind, item, tier, level, floor }`, with three marks: `isNew`, `loved`, `junk`. Things that change hands
(trades, the chest) travel as item, tier and level, so marks stay behind.

| Call in `js/systems/bag.js` | What |
|---|---|
| `inTab(show)`, `piles(show, { sort, better })` | what's in a tab · the same, stacked and sorted |
| `sell(ids)`, `price(ids)`, `tossAll(ids)` | skip favorites and anything you're wearing |
| `love(id, true)`, `junk(ids, true)`, `worse()` | marks · ids that are no better than what you wear |
| `quick()`, `setQuick(i, 'snack:flat_cola')` | the quick slots |

An online save holds about 9,000 things before Firebase's limit; everything else has room for more.
