# Add or change a Safe Room

A Safe Room is a small place that stayed standing when the world went flat, run by a **hob**. The
door on the map takes you inside. All rooms are in **`content/safe-rooms.js`**; look at them without
playing in [`rooms.html`](../rooms.html).

## Change one
Every colour, line, sign and piece of furniture is in the room's entry. Useful ones:

| Line | What it does |
|---|---|
| `floors`, `weight` | which floors it can appear on, and how often |
| `first: 2` | Floor 2's own room: behind three times as many doors there. `first: true` = for every floor that has none of its own |
| `settlement: true` | only behind a settlement's gate (Floor 3) |
| `size: [10, 13]` | width and depth, in steps |
| `floor`, `walls`, `sign`, `light`, `glow` | the look |
| `special` | what the third television shows |
| `keeper` | the hob: name, place (`up` = how high the box they stand on is), fur and apron colours, `lines` (small talk), and the snack they give once a day. What they sell: [Food and drink](ADD-FOOD.md) |
| `guide`, `start` | where the guide stands, where you come in |
| `things` | the furniture |

## Furniture
```js
{ use: 'jukebox', at: [4.35, -2.2], turn: -.9, main: '#7a3ad8' }
```
`at` is [left to right, back to front], with 0, 0 in the middle. `turn` is in quarter turns: 0 faces you,
1 faces right, -1 faces left. Heroes walk around it by themselves.

There is: `counter` `kiosk` `booth` `jukebox` `washer` `basket` `seats` `cot` `shelf` `stove` `screens`
`box_bench` `lockers` `board` `exit` `door` `lane` `ballrack` `plant` `suitcases`,
and three made in code (`js/view/stall.js`): `backstage`, the curtain that leads to your party ([Party teleport](PARTY-TELEPORT.md)), `trolley`, a snack trolley, and `vending`, a machine that shows today's menu behind its glass.

A `job` makes a thing do something: `exit`, `boxes` (the only place Loot Boxes open), `rest` (full health),
`screens` (the show), `bag`, `wardrobe` (change your look), `board` (notices), `door` (the spare door, for a guild hall one day), `backstage` (to a party member).
Every room needs `exit`, `boxes`, `rest`, `board` and `backstage`.

## A new room
Copy an entry, give it a new key, change it, look at it in `rooms.html?room=your_key` (or `node tools/preview.mjs --room your_key`), and run
`node tools/check.mjs`. Give it a menu in `content/food.js` under the same key; without one it sells tea, toast, biscuits and cola.
Think of an ordinary place people wait in, and ask who kept it open.

## New furniture
Something square and simple: copy `trolley` in `js/view/stall.js`. Anything else: a recipe in `tools/models/make_models.py` starting with `f_`, then
`python3 tools/models/make_models.py my_thing`. Add its half width and half depth to `FOOT` in
`js/view/room.js`, so nobody walks through it.

## Which door leads where
A door is always in the same place and always leads to the same room, for everyone. Every floor has doors of its own.
The guide is in all of them, so whichever you find first will do. Adding a room to a floor can change what is behind some doors.
To add, remove or fix a single door for everybody: [Stairwells and fixed places](STAIRWELLS.md#safe-rooms).
