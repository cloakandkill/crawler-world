# Stairwells, Safe Rooms and monsters: the same world for everybody

Everybody finds the same Stairwell in the same park. **See them all:** [`stairwells.html`](../stairwells.html).
Pick a floor, search a town, tap a dot.

## Stairwells
One file for each floor, one line for each Stairwell: `content/stairwells/01.js` holds the ways down from Floor 1,
`02.js` from Floor 2, up to `18.js`.

```
TX | Austin | Zilker Park | 30.26697, -97.77283
```
state | town | place | latitude, longitude

| I want to… | Do this |
|---|---|
| add one | add a line anywhere in the floor's file |
| move one | change its latitude, longitude |
| rename one | change the place. Players see it on the to-do line and the Map |
| remove one | delete its line. Leave at least one in every file |

To get the numbers: on a computer, right-click the spot in any online map and copy them. Then run `node tools/check.mjs`. It finds lines it
can't read, places outside America, and Stairwells within 300 m of one on another floor.

**Which spots are fine:** a park, a town square, a courthouse lawn, a library. Public, open to anybody, easy to walk to.
Never a school, a hospital, a cemetery, a memorial to something terrible, or anybody's home.

**The number is where to look, not where it stands.** The game puts the model within `roomMetres` (160 m) of it: off the road,
out of buildings and water, with its door clear ([Things on the map](MAP-THINGS.md)). Everybody has the same map, so it ends up in the same spot for everybody.
Look at new ones with `stairwells.html?floor=1&check=1&from=0&to=50`: it tries lines 0 to 50 on the real map and lists any without room.

### How many
| Floor | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 to 18 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Stairwells | 4,608 | 2,304 | 1,152 | 576 | 288 | 144 | 72 | 36 | 18 | 9 | 5 | 3 | 2 | 1 |
| Half of the people live within about | 1 mi | 2 mi | 3 mi | 9 mi | 16 mi | 30 mi | 60 mi | 100 mi | 200 mi | | | | | |

- **From the books:** the whole world has 75,000 ways off Floor 1. Each floor has half as many, rounded up. America is about 6% of the
  world's land, so its share of the 75,000 is about 4,600.
- **Ours:** never fewer than one; the last one of all is in the middle of the country, near Lebanon, Kansas.
- **Floors 4 to 18, and half of Floor 3:** named one by one, the best-known places deepest.
- **Floor 1:** one in every county, usually at the courthouse, then more where more people live.
- **Floor 2 and the rest of Floor 3:** a park or town centre in every stretch of country, then more where more people live.
- **Floors 6 and deeper are far apart.** When those floors get built they need a faster way to travel. The books have trains, vehicles and flying houses for that.

### Finding one
The to-do line names the nearest one, with an arrow and the distance. The Map always marks the nearest three (`nearest`); its **Stairwells**
button shows them one by one. When you walk by tapping, **tap the to-do line and your hero sets off** and keeps going until you tap, something
attacks, or something's in the way (`trek`).

### Outside America
Nobody chose places there. Every square of the world has one Stairwell, always in the same spot (`elsewhere` in `content/stairwells/index.js`).
The made-up test towns work the same way. So nobody is ever without a way down.

## Safe Rooms
They place themselves: every square of a floor (`safeRooms.everyMetres` in the floor's file, 330 m) has one, always in the same spot, with the same room behind
the door for everybody. The floor's number is part of the sum, so every floor has different ones. In open country, where no good spot exists,
there's one on dry ground every 660 m or so.

To change a single one for everybody, use `safeRooms` in `content/stairwells/index.js`:
```js
add:  [{ floor: 1, at: [40.73050, -73.99730], room: 'fish_supper' }],   // one more
skip: [{ floor: 1, at: [40.73050, -73.99730], metres: 60 }],                 // none here
```
**This file is public. Only ever put public places in it**, never the street where somebody plays.

Players can't move doors any more: that would only move them for one person.

## Monsters
The world is cut into small squares. Whether a square has a monster right now, what kind, and where on the street, follows from the
square, the floor and the clock. So friends standing together meet the same ones, a few steps apart. Its level still goes by yours, and once you beat it, it's gone
for you until the square's next one. Numbers: `crowd` in `content/settings.js`; how many at once: `spawns` in the floor's file.
- **Bosses on corners** are at the same corner for everybody.
- **Mini-bosses that walk about** follow the same round for everybody, until one sees you.

## For code
`js/map/fixed.js` answers everything: `nearest(floor, lat, lon, n)`, `stairsNear(…)`, `stairsIn(floor, box)`, `roomsNear(…)`. No player's save has a say in it: keep it that way.
`crowdAt` and `crowdIn` in `js/floor.js` say who is about. `node tools/same_world_test.mjs` plays two different players and compares.

## Where the places come from
Names and coordinates: the US Board on Geographic Names (GNIS, public domain), looked up for each place. Town sizes: [GeoNames](https://www.geonames.org) (CC BY 4.0).
The book's numbers: the publisher's own sample of *Dungeon Crawler Carl*, chapter 1.
