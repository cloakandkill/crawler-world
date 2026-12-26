# Changing the game: start here

Everything you're likely to change is a list in **`content/`**. Each file explains its own
words at the top. Edit it (on GitHub: open the file, press the pencil, Commit), wait a minute,
reload the game.

| I want to… | Open | Guide |
|---|---|---|
| change the opening, its lines or timing | `content/scenes/collapse.js` | [Change the opening](CHANGE-THE-OPENING.md) |
| add a floor, or recolour one | `content/floors/`, `content/looks.js` | [Add a floor](ADD-A-FLOOR.md) |
| change what each day on a floor brings, Crowd Requests, how it pays to stay | `content/days.js` | [The days of a floor](DAYS.md) |
| change how fast you level | `content/pace.js` | [Leveling pace](PACE.md) |
| change how followers come and what they bring | `content/viewers.js` | [Followers](FOLLOWERS.md) |
| add or tune a monster or boss | `content/monsters.js` | [Add a monster](ADD-A-MONSTER.md) |
| change who chases you, sneaking, running away | `content/tempers.js`, `content/stealth.js` | [Tempers and sneaking](TEMPERS.md) |
| see which creatures, bosses and gear belong on which floor | | [Creatures by floor](CREATURES.md) |
| add a weapon, armour, a snack or a Loot Box | `content/items.js`, `content/loot-boxes.js` | [Add loot](ADD-LOOT.md) |
| change how rare each tier is, see which item is which tier | `content/loot-boxes.js`, `content/fan-box.js` | [Loot odds](LOOT-ODDS.md) |
| change what fans vote into Fan Boxes, add junk | `content/fan-box.js`, `content/oddments.js` | [Fan Boxes](FAN-BOXES.md) |
| change the five stats, points, stamina, resting, mana | `content/stats.js` | [Stats and stamina](STATS.md) |
| change the fight screen: Run, Magic and Bag, sizes, words | `content/fight-screen.js` | [Fight screen](FIGHT-SCREEN.md) |
| add a spell | `content/spells.js` | [Stats and stamina](STATS.md#mana-and-spells) |
| change the Bag: tabs, sorting, quick slots, selling | `content/bag.js` | [The Bag](BAG.md) |
| change how big things on the map are, or how much room they need | `content/map-things.js` | [Things on the map](MAP-THINGS.md) |
| change how walking and tapping feel | `content/settings.js` | [Walking](WALKING.md) |
| add, move or remove a Stairwell, or one Safe Room | `content/stairwells/` | [Stairwells and fixed places](STAIRWELLS.md) |
| change how many monsters are about, and how long they stay | `content/settings.js`, `crowd` | [Stairwells and fixed places](STAIRWELLS.md#monsters) |
| add or change a Safe Room | `content/safe-rooms.js` | [Add a Safe Room](ADD-A-SAFE-ROOM.md) |
| change what the keepers sell, prices, daily specials, what they say | `content/food.js` | [Food and drink](ADD-FOOD.md) |
| add an achievement, change the Viewer Count | `content/achievements.js`, `content/viewers.js` | [Add an achievement](ADD-AN-ACHIEVEMENT.md) |
| change what the Showrunner says | `content/showrunner.js` | (at the top of the file) |
| change the System AI: its button, menu, and what it says after an update | `content/system-ai.js` | [System AI](SYSTEM-AI.md) |
| add a guide or a lesson | `content/guides.js` | [Add a guide](ADD-A-GUIDE.md) |
| add a class or species (chosen on Floor 3) | `content/classes.js`, `content/species.js` | [Add a class](ADD-A-CLASS.md) |
| add clothes, hats, hair colours, tattoos, prints, or change the Customize screen | `content/customize/` | [Customize](CUSTOMIZE.md) |
| add a ready-made starting hero | `content/heroes.js` | [Customize](CUSTOMIZE.md) |
| change how gear sits on a hero, or how heroes move | `content/items.js`, `js/view/moves.js` | [Heroes](HEROES.md) |
| change what boss maps show and how far, the fog, neighborhoods | `content/maps.js` | [Boss maps](BOSS-MAPS.md) |
| change a pet or add one, cages, food, collars | `content/pets.js` | [Pets](PETS.md) |
| change a skill or add one, and how fast they grow | `content/skills.js` | [Skills](SKILLS.md) |
| see everything the game still needs, and in what order | | [The whole plan](FEATURES.md) |
| change every colour, letter and print effect | `content/theme.js` | [Style guide](STYLE-GUIDE.md) |
| timers, tap to walk, walking, camera, fight difficulty | `content/settings.js` | (at the top of the file) |
| change friends, parties, trades, gold, or how players are seen | `content/social.js`, `content/gold.js` | [Friends and players](SOCIAL.md) |
| change guild prices, ranks, upgrades, contracts | `content/guilds.js` | [Guilds](GUILDS.md) |
| change Backstage, the way to party members: its words, the corridor, how long a visit lasts | `content/backstage.js`, `party.come` in `content/social.js` | [Party teleport](PARTY-TELEPORT.md) |
| set up or update Firebase | `firebase-config.js`, `firebase/setup.html` | [Firebase](FIREBASE-SETUP.md) |
| write what's new in an update | `content/patch-notes/` | [Patch notes](PATCH-NOTES.md) |
| hook something new in  | | [Events, save and Safe Rooms](EVENTS.md) |
| test anything: skip ahead, jump about, get any item, fight anyone | `content/devmode.js` | [Devmode](DEVMODE.md) |

## The three big choices
At the top of `content/settings.js`, one line each:
- `onTimeout`: what a floor's timer takes from you (`'keepGear'` now)
- `timer`: `'personal'` (now: only days you play count) or `'shared'`
- `tapToWalk`: `'everyone'` (now), `'owner'` or `'nobody'`

## Look without playing
- [`looks.html`](../looks.html): every floor's look on a made-up town, and a **Flatten** button
- [`rooms.html`](../rooms.html): walk around every Safe Room (no 3D on your computer? it draws a flat version, also with `?flat=1`)
- [`careers.html`](../careers.html): the species and class screens, without playing to Floor 3
- [`backstage.html`](../backstage.html): the Backstage screen with made-up party members, and the corridor
- [`food.html`](../food.html): every dish, every menu, the specials for the next two weeks
- [`fan.html`](../fan.html): open Fan Boxes as somebody nearly dead, starving or stuffed, and see all the junk
- [`magic.html`](../magic.html): every enchantment, drawback and one of a kind piece, on a walking hero, with the Bag beside it
- [`system.html`](../system.html): the System AI's menu, patch notes and update announcements
- [`maps.html`](../maps.html): every boss map, anywhere on earth
- [`gear.html`](../gear.html): every piece of armour on a hero, in every tier, moving.
- [`customize.html`](../customize.html): the Customize screen with everything unlocked. It saves nothing. `customize.html?first` shows it as new players see it
- [`stairwells.html`](../stairwells.html): every Stairwell in America on one map, floor by floor. Search a town, tap a dot
- [`days.html`](../days.html): every day of every floor, and the question at the Stairwell
- [`models.html`](../models.html): every monster, item and prop, turning
- Replay the opening any time: Menu > Replay the opening. It changes nothing in your save.
- Add `?flat=1` to the game's address for the **flat view**: what a device that can't draw 3D gets
  by itself. Same game, plainer picture. Its sharpness, speed and first line are in
  `content/settings.js` under `graphics.flat`; the drawing is `js/view/flat.js`.
- Add to the game's address: `?town=demo`, `?town=old` or `?town=bridges` for a made-up town, `?at=48.8584,2.2945` to start
  anywhere, `?fresh=1` to start over (this **wipes the save on that phone**).

## Check your work
`node tools/check.mjs` finds misspelled monsters, missing looks and models, floors nobody can
reach and events that never happen, opens each Loot Box 10,000 times and plays test fights.

`node tools/tap_test.mjs` measures how smooth tap to walk is ([Walking](WALKING.md)).

`node tools/same_world_test.mjs` plays two different players and checks that they find the same Stairwells, Safe Rooms, bosses and monsters.

`node tools/walk_test.mjs` plays ten-minute walks and counts how often you're chased (`--walks 6` for a quick look).

## New versions
Every update a player would notice gets a patch note: `node tools/new_note.mjs name-of-the-update`, fill in the file it
makes ([Patch notes](PATCH-NOTES.md)). Then run `node tools/stamp_build.mjs` before a push. Phones with the game open then get a
**New** mark on the System AI button within a few minutes, and reload from its menu when the player likes ([System AI](SYSTEM-AI.md#a-new-version)). For about ten minutes after a push the site can still hand out old files
next to new ones: `sw.js` asks for the newest by its build number, and `index.html` tries again by itself if a mix still gets through. Edited on GitHub without it? Fine:
reloading the page brings the newest files anyway. Saves stay: they are kept apart from the
game's files, and new fields get their starting value.

## Where the code is
| Folder | What |
|---|---|
| `js/game.js` | starts everything: title, touching things, fights, going down |
| `js/floor.js` | a floor at work: timer, monsters, rooms, Stairwells, the to-do line |
| `js/rules/` | rule blocks: what makes a floor different (`maze`, `scene`, `bosses`) |
| `js/rooms.js` | what happens inside a Safe Room |
| `js/map/fixed.js` | where Stairwells and Safe Rooms are, the same for everybody |
| `js/map/fit.js` | finds open ground for Safe Rooms, Stairwells and bosses |
| `js/lessons.js` | plays the guide's lessons |
| `js/fight.js` | the rules of a fight, with no pictures in it |
| `js/aggro.js`, `js/flee.js` | who notices you, chases, gives up · ambushes and the chance to leave a fight |
| `js/systems/` | Loot Boxes, achievements, viewers, Showrunner |
| `js/map/`, `js/walk.js` | your streets, GPS and tap to walk (from EPIC) |
| `js/view/` | everything 3D |
| `js/ui/`, `css/` | menus and popups |
| `js/core/` | the save, the events, the numbers (`stats.js` has every formula) |
| `tools/models/` | makes the 3D models: `floor1.py` to `floor3.py` creatures, `guides.py` guides and settlements, `gear.py` weapons and armour, `make_models.py` the rest |
| `js/customize/` | the Customize screen, and how a look becomes one model |
| `tools/hero/` | makes the hero, hair, clothes and their little pictures; `shot.mjs` draws heroes to a picture |
| `tools/preview.mjs` | draws any other model to a picture without a browser |

House rules: no file name may start with an underscore (the site skips those), and every
saved name starts with `crawler-world`, because EPIC lives on the same address.
