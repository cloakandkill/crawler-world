# Events, the save and Safe Rooms: how to hook things in

For anything that joins later (guilds, friends, chat, trading). None of it needs a change to the
existing files.

## Events
Everything that happens is announced once. Listen, or announce your own:

```js
import { on, emit } from './core/events.js';
const stop = on('fight.won', (f) => console.log(f.monster, f.turns));   // stop() to end it
on('*', (facts, name) => {});                                            // everything
emit('guild.joined', { guild: 'Night Shift' });                          // achievements can use it at once
```
Every event also carries `floor`, `level`, `myHealth` (0 to 100) and `at`.

| Event | Facts |
|---|---|
| `fight.started` | `monster`, `level`, `levelGap`, `boss`, `easy`, `opening` (`ambush`, `pounce` or empty) |
| `fight.charmed` | `monster` (it liked you and missed its first turn) |
| `spell.cast` | `spell` |
| `hit.landed` | a move of yours: `swing` (`punch`, `overhead`, `thrust`, `throw`, or a class move's own), `grade` (`perfect`, `good`, `ok`, `miss`: [the rings](TIMING.md)), `boom` (it goes off), `monster`, `levelGap`, `easy` |
| `hit.dodged`, `hit.taken` | `grade`, `monster`, `levelGap`, `easy` · `share` (percent of your health), the same |
| `skill.learned`, `skill.up`, `skill.gift` | `skill`, `name`, `to` (its new level) · the same · and `gift` ([SKILLS.md](SKILLS.md)) |
| `pet.key`, `pet.found`, `pet.won` | `keys` · `pet` (its kind), `name`, `pets` (how many you have) · the same, once it's yours ([PETS.md](PETS.md)) |
| `pet.level`, `pet.grown`, `pet.heart` | `pet`, `name`, `to` · `power` (what it learned) · `hearts` |
| `pet.fed`, `pet.bought`, `pet.brought` | `pet`, `name`, `food`, `loves` · `thing` · `pet`, `name`, `food` |
| `pet.down`, `pet.out` | `pet`, `name` · `out` (false: into the carrier) |
| `fight.won`, `fight.lost`, `fight.fled` | `monster`, `levelGap`, `turns`, `hitsTaken`, `perfects`, `weapon`, `ownsWeapon`, `boss`, `easy`, `myHealth`, `spells` (how many you cast), `tired` (no stamina left) |
| `monster.noticed`, `monster.warned` | `monster`, `levelGap`, `temper`, `boss`, `onFoot` (walking with GPS), `does` (`chase`, `warn`, `run`) · without `does` |
| `chase.started`, `chase.caught` | the same (once for a whole pack) |
| `chase.lost` | the same, `how` (`sight`, `far`, `tired`, `home`, `room`, and on real walks `still`, `time`), `seconds` |
| `ambush.made` | `monster`, `levelGap`, `boss`, `onFoot` |
| `run.failed` | `monster` (tried to leave a fight and couldn't) |
| `sneak.on`, `sneak.off` | `onFoot` |
| `boss.near` | `monster`, `tier`, `levelGap`, `roams` (a street-corner or roaming boss is within 120 m, once each) |
| `roamer.saw` | `monster` (a roaming boss has noticed you and is on its way) |
| `boss.beaten` | `monster`, `turns`, `tier` (`neighbourhood`, `borough` ...), `lair` (which corner; empty at a Stairwell), `roams` |
| `species.chosen`, `class.chosen` | `species` or `class`, `name`, `was`, `changed` (true when it wasn't the first time) |
| `settlement.entered` | `name`, `fresh` (first time in this one) |
| `map.found` | `map` (`neighbourhood`, `borough` ...), `boss`, `again` (you had it already) |
| `level.up` | `level` |
| `achievement.earned` | `id`, `name` |
| `loot.earned` | `box`, `tier`, `why` |
| `loot.opened` | `box`, `tier`, `items` (how many), and for a Fan Box `mood`: why it won, `need`, `troll` or `whim` |
| `oddment.gained`, `oddment.used`, `oddment.sold` | `id`, `item` (its name) · the same · the same and `gold` ([FAN-BOXES.md](FAN-BOXES.md)) |
| `gear.equipped` | `item`, `id`, `tier`, `slot`, `magic` (`rolled`, `you`, `ours`, `books` or empty), `cursed`, `catches` (how many drawbacks you wear now) |
| `magic.found` | an enchanted thing came out of a box: `item`, `id`, `tier`, `kind` (`rolled`, `you`, `ours` or `books`), `wild`, `catches` ([MAGIC-GEAR.md](MAGIC-GEAR.md)) |
| `curse.lifted`, `gear.dust` | `item`, `id` (a keeper took a curse off · a piece that doesn't survive being taken off) |
| `mark.left` | `mark`, `name` (something that follows you for good) |
| `fight.saved` | `monster` (an effect kept you standing) |
| `gear.gained` | `item`, `id`, `tier` (an item given by something other than a box) |
| `gear.removed`, `gear.tossed`, `gear.sold` | `slot` · `item`, `tier`, `count` · the same and `gold` |
| `stats.spent`, `stats.reset` | `points`, `highest` (your highest stat) · `points` |
| `stamina.low`, `stamina.empty` | `how` (`walk` or `fight`) |
| `boost.started` | `id`, `name`, `minutes` |
| `snack.eaten` | `snack` |
| `food.bought` | `item`, `id`, `n`, `gold` (what it cost), `room`, `here` (eaten at the counter), `special` ([ADD-FOOD.md](ADD-FOOD.md)) |
| `viewers.changed`, `viewers.mark` | `by`, `viewers` · `viewers`, `mark` (a Patron Box is due) |
| `followers.mark` | `mark`, `followers`, `line`, `box` ([FOLLOWERS.md](FOLLOWERS.md)) |
| `pace.ahead` | `days`: you've just passed today's level, once a day ([PACE.md](PACE.md)) |
| `look.changed` | `first` (true for a new crawler) |
| `wardrobe.gained` | `id`, `name`, `slot`: something new to wear |
| `saferoom.entered`, `saferoom.left` | `key`, `room` (which kind), `fresh` (first time in this kind) |
| `room.rested`, `keeper.met` | `room`, `healed` (false while the healing is on its wait) · `room`, `gave` |
| `visible.changed` | `visible` |
| `stairwell.found` | |
| `floor.entered`, `floor.cleared`, `floor.timeout` | `number`, `first` · on `floor.cleared`: `day`, `days`, `left`, `last` (left on the last day), `fell` (time ran out with the Stairwell open). Only the first time for each floor, after that it's `floor.again` |
| `day.started`, `day.slept` | `number` (floor), `day`, `days`, `left`, `last`, `name` · `day` ([DAYS.md](DAYS.md)) |
| `request.step`, `request.done` | `day`, `ask` (its text), `n`, `need` · `day`, `ask`, `box`, `tier`, `left` (still open) |
| `wall.crossed` | `hurts` |
| `guide.met`, `guide.lesson`, `guide.skipped` | `guide`, `lesson` |
| `scene.finished`, `scene.skipped` | `scene`, `replay` |
| `walk.arrived`, `walk.tooFast`, `walk.resumed` | |
| `gold.earned` | `gold`, `from` (only the purse, see SOCIAL.md) |
| `party.jump`, `party.home` | `name` (whose place), `floors` (1 when it's on another floor) · `name` |
| `party.visited`, `party.door` | `name` (who came to you) · `open` (the switch was changed) |
| `friend.added`, `party.joined`, `guild.founded` … | with online play on. The whole list is in [SOCIAL.md](SOCIAL.md) |
| `idle` | nothing has happened for a while |

## The save
One object, `S`, from `js/core/save.js`, kept on the phone under `crawler-world/save-v1`. Read
anything; change only your own part:

```js
import { S, save, extra } from './core/save.js';
const mine = extra('social', { friends: [] });   // = S.ext.social, made if missing
mine.friends.push('abc'); save();
```
| Field | What |
|---|---|
| `id` | a random name for this save |
| `wardrobe` | `own`, `fresh` (ids of earned things to wear), `looks` (saved looks). See [Customize](CUSTOMIZE.md) |
| `hero` | `look`, `name`, `level`, `xp`, `health`, `stamina`, `mana` (null = full), `points` (put into each stat), `healAt` (when a rest heals again), `boosts`, `species`, `class` (ids, missing until chosen) |
| `bag` | items: `{ id, kind, item, tier, level, floor }`, and the marks `isNew`, `loved`, `junk` ([BAG.md](BAG.md)) |
| `quick`, `bagView` | quick slots (null = they fill themselves) · the open tab and sorting |
| `worn` | item ids: `weapon`, `head`, `body`, `back`, `hands` |
| `boxes` | unopened: `{ id, box, tier, why }` |
| `floor` | `number`, `playDays`, `cleared`, … Which day it is: `dayOf()` in `js/systems/days.js` |
| `asked`, `patrons`, `slept` | for each floor, which Crowd Requests and Patron Boxes have paid · the last sleep |
| `achievements`, `viewers`, `stats`, `settings`, `guide` | as named |
| `trip` | only while you're visiting a party member: where, and where home is (`js/systems/trip.js`) |
| `ext` | one drawer for each thing that joins later |

Give boxes with `giveBox([box, tier], why)` and items with `addItem({ item, tier, level })` from
`js/systems/loot.js`, so the events and popups follow. Remove one with `toss(id)`. New fields need no conversion: missing ones get their starting value.

## Safe Rooms
Inside a room `crawler.view()` is `'room'`. Two places are yours to fill, in every room:

```js
import { ROOM_PANELS, ROOM_DOORS } from './ui/screens.js'; import { el } from './ui/ui.js';
/* a row on the notice board */
ROOM_PANELS.push({ id: 'guild', draw: (room, { close }) => el('button.row', { onclick: openGuild }, 'Guild board') });
/* what is behind the spare door. Without this it is boarded up */
ROOM_DOORS.push({ id: 'hall', label: 'Guild hall', act: (room) => openHall() });
/* a tab at the keeper's counter, next to Food and drink */
SHOP_TABS.push({ id: 'sell', label: 'Sell', draw: (room, { redraw, say, purse }) => node });   // from './ui/shop.js'
```
`room.key` is the same for everybody at the same door, so it can name a shared notice board. `RM.id` in `js/rooms.js` says which kind of room it is.

Loot Boxes open only in a Safe Room. `S.settings.visible` is whether others may see this player: `null` never
asked (counts as hidden), `true` or `false`; changing it announces `visible.changed`. Set
`crawler.g.has.players = true` once other players are live, and the guide asks.

## Menus and popups
`js/ui/ui.js`: `sheet({ title, body, foot })` opens a screen, `banner({ kick, name, say })` a poster,
`toast(text)` a small white note near the top (its height is `--notes-top` in `css/ui.css`), `remark(text)` the Showrunner (players know it as the System AI). `HEARD` gets a copy of every remark and banner ([SYSTEM-AI.md](SYSTEM-AI.md)). Colours come from CSS variables such as
`var(--loud)` and `var(--ink-pink)`; see [STYLE-GUIDE.md](STYLE-GUIDE.md).

## A loading spot
Add one line at the end of `js/game.js`: `import('./social/start.js')`. It runs after the game is up.
