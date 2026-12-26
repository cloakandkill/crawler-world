# Things that stand on the map

Safe Rooms, Stairwells, the dungeon entrance and bosses need open ground: never inside a building, on a
road or path, or in water, and with nothing in front of the door. How much room each one needs is in
**`content/map-things.js`**.

## How a spot is found
1. A spot is picked the way it always was: near a path or in a park, never on a road.
2. The game looks up to `search` metres around it for a place where the **whole model** fits.
3. It tries the biggest size first. A model with `wall: true` may stand flush against a building, facing the street.
4. The door must be visible from the street. Only when that can't be done anywhere does it use a closed courtyard.
5. Trees, lamps, parked cars and maze walls make way for it.

Everyone gets the same Safe Rooms and Stairwells, on every visit: [Stairwells and fixed places](STAIRWELLS.md).

## Change how big something is
```js
{ model: 'safe_room', scale: 1.05, box: [-1.95, 1.95, -1.2, 1.4], tall: 5, wall: true },
```
| Word | Meaning |
|---|---|
| `scale` | how big it is drawn. 1 = 1; the hero is 2.4 tall |
| `box` | the model's own left, right, back and front. Run `node tools/check.mjs`: it tells you the right numbers |
| `tall` | where the name floats |
| `wall` | it has a flat back and may lean on a building |
| `front` | (for the whole thing) metres kept free before the door |

Bigger models find room less often, so keep a small one at the end of each list.

## Use a new model
1. Add a recipe in `tools/models/make_models.py` starting with `d_`, the door facing forward, and run
   `python3 tools/models/make_models.py my_model`. For narrow streets give it a flat back.
2. Add it to the list of `sizes`, from big to small.
3. Run `node tools/check.mjs` and copy the `box` it gives you.

## A new boss
Add it to `boss.round`: how far it sticks out from its middle, times its `scale`. Not listed counts as `usual`.

## Look at it
- `?town=old` opens a made-up old town: crooked blocks, narrow lanes, closed courtyards. The hardest test.
- `?town=demo` is an ordinary town with parks.

The code that finds the room is `js/map/fit.js`; `js/map/places.js` picks the spots.
