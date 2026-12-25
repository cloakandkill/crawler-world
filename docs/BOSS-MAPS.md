# Boss maps, the fog and neighborhoods

Beat a boss and it drops a map. The bigger the boss, the more ground it covers. Everything is in **`content/maps.js`**.

**See it without playing:** open [`maps.html`](../maps.html). Pick a floor and your level, press a **+** button to get a map, type any
place on earth. It uses a pretend save, so your own is safe. `?town=demo` uses the made-up town.

## What each one does
| Boss | Map | Shows | Across |
|---|---|---|---|
| Neighborhood | Neighborhood Map | streets, Safe Rooms, Stairwells, bosses, and monsters out right now (red dots) | 1 mile, about four neighborhoods |
| Borough | Borough Field Guide | which monsters live in each neighborhood, and their levels. Not the streets | 3 miles, about 36 |
| City | Map of the Stars | every boss, with name and level | 10 miles, about 400 |

- A map covers the place **where the boss fell**, and stays until that floor's timer runs out. Win more to clear more of your town.
- Beat another boss close to the same spot and the new map replaces the old one.
- With no map you see where you've walked. Safe Rooms always show through the fog.
- Tap a mark for its card. **Point me there** turns the arrow at the top towards it, for walking and for tapping.
- A faded cross is a boss you've beaten, with the time until it's back.
- Far away, a star may say "roughly here": its exact corner is worked out when you get near.

## Change something
**Bigger or smaller:** `miles`. **What a map shows:** the words in `shows`, explained at the top of the file. Mix them freely:
```js
borough: { name: 'Borough Field Guide', ink: 'silver', miles: 3, shows: ['lives', 'bosses'], about: '…', found: '…' },
```
**Maps that walk with you** instead of staying where the boss fell: `follows: true`.

**A map for a bigger boss** (province, country, floor): copy an entry and name it after the `tier` in `content/monsters.js`. Its button on the
Map screen appears by itself.

**A boss that shouldn't drop one:** add it to `noMap`.

**The fog:** `fog.seesMetres` is how far it clears around you. `remember: false` forgets where you've been.

## Neighborhoods
Each half-mile square is home to three of the floor's monsters: one weak, one middling, one strong, so there's a local for every level.
You meet the locals about six times as often as anybody else (`lands.times`; 1 switches it off). Squares, names and locals are the same for
every player. A new monster on a floor joins in by itself. `names` are the patterns; `{m}` is one of the locals.

## From the books, and what's ours
- **Books:** the three maps, their names and what they show; every fighter gets a copy; a Neighborhood Map covers about a square mile;
  Safe Rooms show through the fog; dots and stars. Sources: [FEATURES.md](FEATURES.md#sources).
- **Ours:** 3 and 10 miles, because the books give no number. Neighborhoods half a mile wide, so that a Neighborhood Map covers a few of them,
  as Jaden asked. The names of neighborhoods. "Point me there".

## Privacy
- **Other players are never on this map.** Who can see whom is in [SOCIAL.md](SOCIAL.md), and nothing here changes it.
- Where you've walked is kept on the phone only (`crawler-world/walked-v1`). It is not part of the save and never goes online.
- The maps you own are in your save, with the spot where each boss fell.

## Kind to the map service
One view loads at most `screen.mostTiles` (6) pieces of street map. A wider view uses coarser pieces, not more of them, and every piece
is kept on the phone for a week. Stars and neighborhoods are worked out without any map data at all.

## For code
| | |
|---|---|
| `js/systems/maps.js` | `give(kind, lat, lon, boss)`, `owned(kind)`, `covers()`, `pins(box, metresAcross)`, `mapOf(monster)`, `walked(box)` |
| `js/map/land.js` | `landAt(floor, lat, lon)` gives `{ name, kinds }`, `localTable(floor, lat, lon)` |
| `js/map/flat.js` | `streets(canvas, boxes, px, style)`: streets on a flat canvas |
| `js/ui/mapscreen.js` | the screen. `crawler.g.pin = { text, point: { lat, lon } }` points the arrow at anything |

Event: `map.found` (`map`, `boss`, `again`). A quest could give a map with `give('neighbourhood', lat, lon, '')`.
