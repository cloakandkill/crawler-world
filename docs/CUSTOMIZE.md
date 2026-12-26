# Customize: how a crawler looks

Everything on the Customize screen is a list in **`content/customize/`** or in **`content/heroes.js`**. Change a line, reload, look.
You don't need to know code for anything on this page except "a completely new shape", at the end.

In the game the screen opens twice: once at the very start, and after that only from the lockers in a Safe Room (`customize()` in
`js/game.js` says no anywhere else).

**Try it without playing:** open [`customize.html`](../customize.html). Everything is unlocked there, nothing is saved, and the
**That's me** button gives you the look as text, ready to paste into `content/heroes.js`.

| I want to… | Open | What to do |
|---|---|---|
| add a new colour version of something, or a shirt with another print | `content/customize/wardrobe.js` | copy a line, new `id`, other `colours`, `p` or `print` |
| say how something is earned | `content/customize/wardrobe.js` | `get: { achievement: 'moth' }` or `get: { box: 'silver' }` |
| add a tattoo, scar, face paint or shirt print | `content/customize/marks.js` | copy one, change its drawing |
| add an eye, brow or mouth shape | `content/customize/faces.js` | copy one, change its numbers |
| add a body, nose or jaw | `content/customize/bodies.js` | copy one, change its numbers |
| add a ready-made person | `content/heroes.js` | build them on `customize.html`, paste the text |
| change skins, hair colours, patterns, tabs, words, how many looks can be saved | `content/customize/screen.js` | edit the list |
| add a completely new shape (a new hat) | `tools/hero/` | [below](#a-completely-new-shape) |

After adding something to wear, a body or a person, make its little picture, then check everything:
```
node tools/hero/pics.mjs hat        (or: people hair beard shape top over bottoms shoes eyewear neck hands waist back)
node tools/check.mjs
```
The checker names anything misspelled, missing or without a picture.

## Something to wear
```js
{ id: 'cap_red', slot: 'hat', name: 'Red cap', part: 'hat_cap', colours: ['#c8202e', '#a01824', '#ffffff'] },
```
| Word | What it is |
|---|---|
| `id` | **never rename or delete one**: somebody may be wearing it |
| `slot` | `top over bottoms shoes hat eyewear neck hands waist back`, or `hair`, `beard` |
| `part` | its shape: a file in `models/hero/`. Many things can share one |
| `colours` | main, trim, small details. Players can change all three |
| `p`, `pc` | a pattern (numbers in `screen.js`) and its colour |
| `print`, `backPrint`, `printColours` | a drawing from `marks.js` on the chest or the back |
| `get` | how to earn it. Left out, everybody has it |

**Rules:** body, face, skin, hair, beards, marks and tattoos are always free. Every slot keeps plenty that is free. A piece with a box
tier can turn up in a Loot Box of that tier or better (`boxChance` in `screen.js` says how often); one with an achievement comes with it.

## A drawing (tattoo, scar, paint, print)
A list of steps, drawn in order. The whole list of steps is at the top of `marks.js`.
```js
{ id: 'moon', name: 'Moon', draw: [['fill', 'a', 'M-20 -30 A34 34 0 1 0 -20 30 A26 26 0 1 1 -20 -30'], ['dots', 'b', 3, [24, -10, 30, 8]]] },
```
`a` and `b` are the colours the player picks.

## A body or a face
Every body is the same model, stretched by sliders from -1 to 1. Clothes, hair and bags stretch along, so nothing needs refitting.
```js
{ id: 'lanky', name: 'Lanky', v: { height: .9, build: -.5, shoulders: -.1 } },
```

## What a look is
One small piece of text with everything in it. It is kept in the save as `S.hero.look`, and saved looks are in `S.wardrobe.looks`.
`S.wardrobe.own` holds the earned things. Old saves that only say `'varsity'` still work: they mean that hero in `heroes.js`.
In the browser's console, `crawler.look()` prints yours.

```js
import { openCustomize, randomLook } from './customize/index.js';    // the screen
import { give } from './customize/closet.js';                         // give('cap_red') unlocks a thing
import { makeHero, setLook, dropHero } from './view/hero.js';         // a hero in 3D: docs/HEROES.md
```
Events: `look.changed` when somebody presses Done, `wardrobe.gained { id, name, slot }` when something new can be worn.

## A completely new shape
Shapes are made by small recipes in `tools/hero/`: `garments.py` (clothes), `hair.py`, `hats.py` and `hats2.py`, `beards.py`, `extras.py` (the rest). Copy the
recipe closest to yours, give it a new name, and run
```
python3 tools/hero/make_hero.py hat_top          makes models/hero/hat_top.cwm
```
Add its line to `wardrobe.js`, then look at it on every body, from every side:
```
node tools/hero/shot.mjs --item hat_top           on all 14 bodies
node tools/hero/shot.mjs --item hat_top --yaw 1.6
```
How the recipes work, and what a shape file needs, is in [Heroes](HEROES.md).

## How much there is, next to Uni-mons
Uni-mons is the yardstick for this screen. The rule: **at least as many shapes in every category**, not only more colours.

| Category | Uni-mons, things (shapes) | Here now, things (shapes) |
|---|---|---|
| Hair | 54 (54) | 47 (47) |
| Beards | 9 (9) | 14 (14), and 8 kinds of stubble |
| Tops and jackets | 61 (21) | 39 (14) |
| Legs | 29 (5) | 17 (6) |
| Shoes | 34 (9) | 11 (4) |
| Hats | 80 (40) | 63 (55) |
| Glasses and masks | 20 (13) | 11 (8) |
| Neck | 22 (7) | 9 (7) |
| Hands | none | 7 (6) |
| Waist | none | 7 (5) |
| Back | 79 (43) | 10 (8) |
| Eyes | 11 | 18 |
| Brows | 8 | 14 |
| Mouths | 11 | 16 |
| Marks and scars | 11 | 30 |
| Face paint | none | 16 |
| Tattoos | none | 28, in 10 places |
| Prints for shirts | none | 32 |
| Bodies | none | 14, and 11 sliders |
| Noses and face shapes | none | 12 and 10, and 16 sliders |
| Skin tones | 16 | 28 |
| Hair colours | 28 | 32, and any colour |
| Eye colours | 15 | 20, and any colour |
| Saved looks | 12 | 18 |
| Undo steps | 30 | 60 |
| Ready-made people | 80 sets | 12 |

Still behind in shapes: hair, tops, shoes, hats, glasses, back. Those come next.
