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
| `fight.started` | `monster`, `level`, `levelGap`, `boss`, `easy` |
| `fight.won`, `fight.lost`, `fight.fled` | `monster`, `levelGap`, `turns`, `hitsTaken`, `perfects`, `weapon`, `ownsWeapon`, `boss`, `easy`, `myHealth` |
| `boss.beaten` | `monster`, `turns` |
| `level.up` | `level` |
| `achievement.earned` | `id`, `name` |
| `loot.earned` | `box`, `tier`, `why` |
| `loot.opened` | `box`, `tier`, `items` (how many) |
| `gear.equipped` | `item`, `id`, `tier`, `slot` |
| `gear.gained` | `item`, `id`, `tier` (an item given by something other than a box) |
| `gear.removed`, `gear.tossed` | `slot` · `item`, `tier` |
| `snack.eaten` | `snack` |
| `viewers.changed`, `viewers.mark` | `by`, `viewers` · `viewers`, `mark` (a Patron Box is due) |
| `saferoom.entered`, `saferoom.left`, `saferoom.moved` | `key` |
| `stairwell.found`, `stairwell.moved` | |
| `floor.entered`, `floor.cleared`, `floor.timeout` | `number`, `first` |
| `wall.crossed` | `hurts` |
| `guide.met`, `guide.lesson`, `guide.skipped` | `guide`, `lesson` |
| `scene.finished`, `scene.skipped` | `scene`, `replay` |
| `walk.arrived`, `walk.tooFast`, `walk.resumed` | |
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
| `hero` | `look`, `name`, `level`, `xp`, `health` |
| `bag` | items: `{ id, kind, item, tier, level, floor }` |
| `worn` | item ids: `weapon`, `head`, `body`, `back`, `hands` |
| `boxes` | unopened: `{ id, box, tier, why }` |
| `floor` | `number`, `playDays`, `cleared`, … |
| `achievements`, `viewers`, `stats`, `settings`, `guide` | as named |
| `ext` | one drawer for each thing that joins later |

Give boxes with `giveBox([box, tier], why)` and items with `addItem({ item, tier, level })` from
`js/systems/loot.js`, so the events and popups follow. Remove one with `toss(id)`. New fields need no conversion: missing ones get their starting value.

## Safe Rooms
Add a panel to every Safe Room:

```js
import { ROOM_PANELS } from './ui/screens.js'; import { el } from './ui/ui.js';
ROOM_PANELS.push({ id: 'guild', draw: (room, { close }) => el('button.row', { onclick: openGuild }, 'Guild board') });
```
`room.key` is the same for everybody who stands at the same room (except the first one, `'first'`,
which is placed just for you), so it can name a shared notice board.

## Menus and popups
`js/ui/ui.js`: `sheet({ title, body, foot })` opens a screen, `banner({ kick, name, say })` a poster,
`toast(text)` a small note, `remark(text)` the Showrunner. Colours come from CSS variables such as
`var(--loud)` and `var(--ink-pink)`; see [STYLE-GUIDE.md](STYLE-GUIDE.md).

## A loading spot
Add one line at the end of `js/game.js`: `import('./social/start.js')`. It runs after the game is up.
