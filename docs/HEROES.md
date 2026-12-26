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
| `worn` | gear: `{ weapon, head, body, back, hands, legs, feet ... }`, each `{ item, tier }` or null |
| `detail` | `'near'` menus and fights, `'map'` you on the map, `'far'` other players |
| `setLook(h, look)` | dress it anew in place. `wear(h, worn)`: gear only |
| `mood(h, 'win', 2)` | its face for 2 seconds: `calm blink fight shout hurt win` |
| `dropHero(h)` | **call it when you throw a hero away**, or the phone's memory fills up |
| `h.userData.ready` | a Promise: it's dressed and can be drawn |

**Speed.** A hero is one model and one ink outline, whatever they wear: 2 things to draw, plus 2 for each piece of gear.
Triangles, outline not counted: about 43,000 near, 15,000 on the map, 5,000 far away. A full suit of plate: 65,000, 23,000 and 8,000.

## Movements
In `js/view/moves.js`, as a few key poses each: `Idle Pose Walk Run Fight Punch Swing Thrust Throw Hurt Dodge Guard Down Win Wave Twirl`.
The numbers are degrees for each joint. See one in six moments:
```
node tools/hero/shot.mjs --look gig --clip Swing
```
Which move goes with a weapon's `swing`, and when the blow lands, is `HITS` at the top of `js/view/arena.js`.

## Gear as clothes
Worn armour **replaces the player's own clothes**: chest gear takes off the shirt and jacket, leg gear the trousers, and so on
(`replaces` in `content/customize/gear.js`). Their own things come back when the gear comes off. It shows in fights, on the map,
in Safe Rooms, on friends' screens and as the item's picture in the Bag, all from one line on the item.

**Give an item its look:** add `garment` to its line in `content/items.js`.
```js
stop_plate: { name: 'Stop Sign Breastplate', slot: 'body', armour: 5, garment: 'gear_stopplate', ... },
king_mail:  { name: 'The King\'s Mail',      slot: 'body', armour: 6, garment: { shape: 'gear_mail', colours: ['#e8d8a0', 'tier', '#7a1f2e'] }, ... },
```
| | |
|---|---|
| `shape` | a name from `content/customize/gear.js` (13 for the chest, 4 legs, 3 feet, 5 hands, 4 backs), or any `part` of the wardrobe (`'hat_wizard'`) |
| `colours` | armour, edges, what's under it. `'#rrggbb'`, or `tier`, `dark`, `glow` (the tier's own colours), or `main` (the item's `main`) |
| `p`, `pc` | a pattern and its colour: 18 scales, 19 chain mail, 20 quilting, the rest in `screen.js` |
| `print`, `backPrint` | a drawing from `marks.js` on the chest or the back |
| `hides` | more of the player's things to take off, like `['neck']` |

- **Nothing written?** It still shows: something that suits its `icon` or slot, in the item's `main` colour (`otherwise` in `gear.js`).
- **One of a kind.** An item in the bag may carry its own `garment`, in the same words. It wins over the line in `items.js`, so a random
  or unique piece can bring its own colours: `{ item: 'duct_tape_vest', tier: 'gold', garment: { shape: 'gear_tape', colours: ['#23e5e8'] } }`.
- **New slots** (`legs`, `feet`, `neck`, `waist`, `face`) already dress the hero. Add the slot to `slots` at the end of `items.js` and it works.
- **A new shape** is a short recipe in `tools/hero/gear.py`: copy the closest one, build it, add its line to `gear.js`, look at it.

**Look at it:** open [`gear.html`](../gear.html): every item and shape on a hero, in every tier, moving. Or make pictures:
```
python3 tools/hero/make_hero.py gear_mine
node tools/hero/shot.mjs --garment gear_mine --bodies       on all 14 bodies
node tools/hero/shot.mjs --gear railing_spear+stop_plate,duvet_cape
```

## Things in the hand or on the head: `hold` and `wear` in `content/items.js`
Weapons, shields and most helmets are models of their own. Three lists: where, how it's turned, how big.
`[[x, y, z], [turn, turn, turn], size]`. Leave it out if the usual place is fine.

| Slot | Measured from |
|---|---|
| weapon (`hold`) | the middle of the right fist |
| head (`wear`) | the crown of the head |
| back (`wear`) | between the shoulder blades |
| hands (`wear`) | one forearm with `arm: 'L'` (shields) |

`hides: ['hair']` or `['hair', 'glasses']` on a helmet hides those. `twoHands: true` closes the left fist too.
Thick clothes push things on the back outwards by themselves.

## How the shapes are made (`tools/hero/`)
| File | What |
|---|---|
| `rig.py` | the bones, and how skin follows them |
| `clay.py` | shapes made of soft clay, turned into triangles |
| `body.py` | the body, head and hands |
| `tailor.py`, `garments.py` | cloth that lies on the body: sleeves, seams, pockets · the clothes |
| `hair.py` | the hairstyles |
| `gear.py` | armour: breastplates, mail, robes, greaves, boots, gauntlets, cloaks |
| `bits.py`, `hats.py`, `hats2.py`, `beards.py`, `extras.py` | helpers (lumps, turned things, straps, plates) · hats · beards · glasses, bags, belts |
| `make_hero.py` | builds them: all, or just the names you give it |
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
