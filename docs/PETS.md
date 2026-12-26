# Pets

From Floor 2 on, the first boss you beat on a floor drops a **cage key** (Menu > Pets). It opens one cage of three. What comes out is wild: it follows you
but won't fight. Feed it, or win fights while it watches, and it's yours. Then it walks beside you, bites after each of your turns, takes a hit
now and then, and grows up to your own level. At level 15 it's fully grown and learns its second power.

It never dies. Knocked out, it's back after a rest in a Safe Room, some Critter Balm, or 90 minutes.

**Look at it without playing:** [`pets.html`](../pets.html): every pet, level and collar, the cages, the counter, a fight, and how it follows you.
**Try it in the game:** devmode ([DEVMODE.md](DEVMODE.md)) > Hero > Pets: any pet at any level, a cage key, hungry, knocked out.

## Change it: everything is in `content/pets.js`
| I want to… | Change |
|---|---|
| choose from more cages, or start on another floor | `cages.doors`, `cages.fromFloor` |
| win them over faster or slower | `winning.trust`, and what a snack or fight counts for |
| have them grow faster | `levels.share` (of a fight's XP), `levels.catchUp`, `levels.per100Metres` |
| have them grown sooner, or bigger | `levels.grown`, `levels.size` |
| make hearts quicker, or worth more | `bond.hearts`, `bond.each` |
| feed them more often | `bond.meals`, `bond.hungryAfterHours` |
| change how strong one is | its `power`, `health` and `takes` |
| change what it likes to eat | its `likes` (ids from `content/food.js` and `content/items.js`) |
| change prices, collars, or add a collar | `things` |
| change any sentence | `about`, `power1`, `power2`, `words` |

After a change run `node tools/check.mjs`. It finds spelling mistakes in ids, and plays 150 fights with each pet against two bosses (look for
"Pets:"). A pet should turn a hard fight into a fair one, not win it: about 10 to 25 more wins out of 100 at a boss of your own level.

## Add a collar (no code)
```js
green_collar: { slot: 'collar', name: 'Garden Hose', price: 120, colour: '#3aa85a', gives: { health: .05, power: .05 }, about: 'Still drips.' },
```
Every pet wears it at once: `colour` is painted on the model.

## Add a pet
**From a model that's there:** copy a pet in `kinds`, give it a new id, other `colours`, `name`, `likes` and powers. Done. It turns up in cages by itself.

**With its own body:** copy a recipe in `tools/models/pets.py`, rename it, change shapes and parts (the words are the same as for monsters:
[ADD-A-MONSTER.md](ADD-A-MONSTER.md#a-new-body)), then
```
python3 tools/models/make_models.py my_pet       (needs numpy, scipy, scikit-image, fast-simplification)
node tools/preview.mjs my_pet --clip Attack --t .4
```
Keep the line `tag(u)` in it: that's the collar. The collar is always the colour called `extra`.

## Powers
`does` takes the same pieces as species and classes ([the list](ADD-A-CLASS.md)) and `effects` the words of `content/stats.js`. They count while the pet
is with you, yours and awake. Four pieces are for pets only:

| Piece | Example | |
|---|---|---|
| `bite` | `{ times: 2, first: true, stun: .25 }` | a bite this much harder (only the first one of a fight) · chance that the monster loses its turn |
| `heals` | `{ share: .04, every: 3 }` | gives you this share of your health every third turn |
| `saves` | `1` | so many times a fight, the hit that would finish you leaves you at 1 health |
| `brings` | `{ every: 12, list: ['flat_cola'] }` | something from the list in your bag, every so many hours |

## How it works
| File | |
|---|---|
| `content/pets.js` | all words and numbers |
| `js/systems/pets.js` | keys, trust, levels, hearts, food, collars, the save (`S.ext.pets`) |
| `js/view/petview.js` | the model, its picture, and following you (`Follower`) |
| `js/ui/pets.js`, `css/pets.css` | the Pets screen, the Cage Room, the counter's tab, news |
| `js/fight.js` | `fight({ pet })`: its turn after yours, and hits that go to it. `js/view/arena.js` acts it out |

A fight without `pet` is the same as before. Practice fights and duels leave it out. In a party's boss fight everybody brings their own, and each
sees only theirs. Events: [EVENTS.md](EVENTS.md).

**In the books** the pet comes from a reward room behind a boss (one key, several cages), starts out hostile, is won over with biscuits and hunts, is
level 13 on Floor 3 and full grown at 15 on Floor 4, learns to shake the ground, needs its own healing, and rides in a carrier. Ours follows
that. Our own: it never dies, all looks, names and lines, and every kind except the feathered dinosaur's species.

**Not there yet:** a bed (comes with your own space), a saddle and claws (with more gear), and showing your pet to friends on the map.
