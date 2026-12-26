# Heroes: the model, its movements, and gear on it

What players can choose is in [Customize](CUSTOMIZE.md). This page is about what's underneath.

## Put a hero somewhere
```js
import { makeHero, setLook, wear, mood, dropHero, playAnim } from './js/view/hero.js';
const h = makeHero(look, worn, { detail: 'map' });   scene.add(h);   playAnim(h, 'Walk');
```
| | |
|---|---|
| `look` | a look, or the id of a ready-made hero (`'nan'`). Nonsense gives a plain hero, never an error |
| `worn` | gear: `{ weapon, head, body, back, hands, legs, extra }`, each `{ item, tier }` or null |
| `detail` | `'near'` menus and fights, `'map'` you on the map, `'far'` other players |
| `setLook(h, look)` | dress it anew in place. `wear(h, worn)`: gear only |
| `mood(h, 'win', 2)` | its face for 2 seconds: `calm blink fight shout hurt win` |
| `dropHero(h)` | **call it when you throw a hero away**, or the phone's memory fills up |
| `h.userData.ready` | a Promise: it's dressed and can be drawn |

**Speed.** A hero is one model and one ink outline, whatever they wear: 2 things to draw, plus 2 for each piece of gear.
Triangles, outline not counted: about 43,000 near, 15,000 on the map, 5,000 far away (up to 6,000 for the busiest outfits).

## Movements
In `js/view/moves.js`, as a few key poses each: `Idle Pose Walk Run Fight Punch Swing Thrust Throw Hurt Dodge Guard Down Win Wave Twirl`.
The numbers are degrees for each joint. See one in six moments:
```
node tools/hero/shot.mjs --look gig --clip Swing
```
Which move goes with a weapon's `swing`, and when the blow lands, is `HITS` at the top of `js/view/arena.js`.

## Gear: `hold` and `wear` in `content/items.js`
Three lists: where, how it's turned, how big. `[[x, y, z], [turn, turn, turn], size]`. Leave it out if the usual place is fine.

| Slot | Measured from |
|---|---|
| weapon (`hold`) | the middle of the right fist |
| head | the crown of the head |
| body | the breastbone |
| back | between the shoulder blades |
| hands | each hand, or one forearm with `arm: 'L'` (shields) |
| legs | each foot, or each shin with `on: 'shin'` (pads) |
| extra | the bone it names: `bone: 'belt'`, `chest`, `neck`, `handL`, `shinR` … |

`garment` says what kind of clothing a piece is (`plate`, `jacket`, `boots` …; the list is at the top of `content/items.js`), for deciding what it replaces.

`hides: ['hair']` or `['hair', 'glasses']` on a helmet hides those. `twoHands: true` closes the left fist too.
Thick clothes push body and back gear outwards by themselves. Look at it:
```
node tools/hero/shot.mjs --gear railing_spear+cone_helm,duvet_cape
```

## How the shapes are made (`tools/hero/`)
| File | What |
|---|---|
| `rig.py` | the bones, and how skin follows them |
| `clay.py` | shapes made of soft clay, turned into triangles |
| `body.py` | the body, head and hands |
| `tailor.py`, `garments.py` | cloth that lies on the body: sleeves, seams, pockets · the clothes |
| `hair.py` | the hairstyles |
| `bits.py`, `hats.py`, `hats2.py`, `beards.py`, `extras.py` | helpers (lumps, turned things, straps, plates) · hats · beards · glasses, bags, belts |
| `make_hero.py` | builds them: all, or just the names you give it |
| `gear.mjs` | gear and magic looks on a hero, drawn without a graphics card |
| `pics.mjs`, `shot.mjs` | the little pictures for the screen · pictures for you |

- A recipe is one function with `@piece` above it. Its name is the file's name.
- **Colours** are never fixed in a shape: each part says `main`, `trim` or `detail`, and the wardrobe line fills them in.
- **`covers`** says which skin and which clothes underneath to leave out, so nothing pokes through.
- **`bulk`** says how thick a coat is, so bags, belts and scarves move outwards over it. **`push`** marks the things that move.
- **`hat=`** says where the rim sits and what hair does under it: `cap` (pressed down), `hide` or `keep`.
- Every shape is saved at three sizes: near, map and far.
- `make_hero.py --out /tmp/try` builds somewhere else, so you can try without touching the game.

It needs Python 3 with numpy, scipy, scikit-image and fast-simplification. The picture tools need Node 22 and two packages
(see the top of `headless.mjs`). Players need none of this.

## The look, in short
Grown-up comic-cover proportions, 6.5 heads tall, big hands and feet. Black ink outline, shadows in flat steps with a few hatch marks,
one hot and one cold rim of light. Ordinary people in what they wore when it happened, then whatever they found since.
Characters are ours: nobody from a book, and no outfit people would recognize as theirs.

## Species and classes
A line in `content/species.js` can carry a `body`: the same sliders as in `content/customize/bodies.js`, added to the player's own.
