# Walking

Tap anywhere and your hero goes straight there. Only buildings and water are gone round. A bridge counts as
ground. With GPS on, your hero follows your real steps instead.

## Change how it feels
Everything is in **`content/settings.js`**.

| Number | What it does |
|---|---|
| `walk.tapSpeed` | How fast you run, in metres a second |
| `walk.speedUp`, `walk.slowDown` | How quickly you get going and stop. Bigger = snappier |
| `walk.turn` | How quickly your hero turns. Bigger = quicker |
| `walk.stopMetres` | How close you walk to a `monster` or a `door` you tapped |
| `walk.wallsSinkMetres` | On maze floors the low stone walls drop into the ground this close to you. 0 = never |
| `walk.way.cost` | What kinds of ground to avoid, for `town` and `maze` floors. 1 = as good as a street |
| `walk.way.cornerMetres` | How wide corners are rounded |
| `walk.gps` | How real steps are smoothed |
| `touch.wobblePixels`, `touch.tapSeconds` | How much a thumb may wobble, and how long it may rest, and still count as a tap |
| `touch.fingerPixels` | How close to a small monster a tap means the monster |
| `touch.labelPixels` | How close beside a name tag a tap still means the tag. A tap on the tag itself always means its thing |
| `touch.farMetres` | A tap on the sky or far away walks this far that way |
| `camera.follow` | How closely the camera follows. Smaller = lazier |

**Want heroes on one kind of floor to keep to the streets?** Set `yard` to 2 or more in that floor's `cost`.
**Want solid blocks to hurt when somebody walks through one?** That's `wallHurts` in the floor's file
([Add a floor](ADD-A-FLOOR.md)). The low walls never hurt.

## Check it still feels right
`node tools/tap_test.mjs` taps around three made-up towns on frames as uneven as a slow phone's. It measures how
soon the first step comes, detours, stops, jumps and walks through buildings, and says **Walking is as smooth
as it should be** or names what got worse. The limits are at the top of that file.

Look for yourself by adding one of these to the game's address:
- `?town=demo`: an ordinary town with a river
- `?town=old`: narrow lanes and closed courtyards
- `?town=bridges`: roads that cross without meeting

## Where the code is
- `js/walk.js`: moving, by tapping and by GPS
- `js/map/way.js`: finding the way
- `js/map/path.js`: the street net, for very long ways and for things that need the nearest street
- `js/game.js`: fingers (`touch`), and walking up to things (`reachFor`)
- `js/view/world.js`: what a finger points at (`pointed`), and the camera (`frame`)
