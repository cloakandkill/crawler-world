# Devmode: every testing tool in one menu

**Open it:** hold the **Viewer Count** (top right) for 3 seconds. A line fills up under it. Type the word, press Open. Capitals and spaces
around it don't matter. A normal tap on the counter still opens the show.

It stays open on that phone, also after a reload. The small **DEV** mark on the screen is the menu button from then on, and says which save
you're in. In a fight it shows a row of buttons instead, so you can still see the fight. **Switch it off:** the last button in the menu.

> **The word isn't a secret.** It's a cheat code. The game's code is public and the word stands in it (`content/devmode.js`), so anybody who
> looks can find it. That's fine: devmode only changes the game on that person's own phone, and the guard below keeps made-up things
> away from everybody else.

## Test copy or real save
| | |
|---|---|
| **Test copy** | A second save, copied from yours. Do anything. It isn't online and never touches your real one. **Saves > Back to my real save** brings the real one back exactly as you left it. |
| **Real save** | Everything works here too, but the first tool that changes something asks first, and keeps a copy under **Saves > Real save, before devmode** (the last three). From then until you reload, boards, guilds, trades and duels are shut. A level or gold you gave yourself is really yours then, and friends see it. |

Cheats like "Nothing hurts you", game speed and tried-out numbers are gone after a reload. What's in the save stays.

## What's in it
| Tab | For |
|---|---|
| **Saves** | test copy and back · ready-made situations · keep a moment and return to it · reset one part (lessons, achievements, bag…) · change any value |
| **Travel** | any floor, Safe Room, Stairwell, boss or place on earth · tap to jump · boss maps and fog · pretend GPS, for testing real walking on the sofa |
| **Hero** | nothing hurts you · one hit wins · never tired · level, XP, points, stats, health, gold, species, class, spells, skills, pets, looks, viewers |
| **Give** | any item, food, box or achievement · dress me · one of everything |
| **Spawn** | any monster or boss at any level · empty the street · nobody new · bosses come back · be hunted, or never noticed |
| **Fight** | start one, ambushed or ambushing · win, lose or leave at once · perfect timing · what are my chances |
| **World** | game speed · skip ahead hours or days · any day of the floor, Crowd Requests · end every wait · looks and light · **try any number** in the settings |
| **Replay** | the opening, any lesson, every line, announcement, sound and screen · patch notes · make any event happen |
| **Online** | online testing (below) · what's connected · pretend players · a pretend party member, to try Backstage alone |
| **Check** | copy a report · frame rate, exact position · outlines, ground and monsters drawn on the map · errors · preview pages |

The search field at the top finds a tool by what it does ("cooldown", "teleport").

**Copy a report** is made to be pasted to Claude or anyone fixing a bug. It holds the build, phone, frame rate, hero, what's around (roughly),
the last events and errors. It leaves out where you are, your name, friend code, sign-in and the Firebase settings.

## Testing online
In a test copy: **Online > Online testing**. It signs that copy in with your account. Friends see you as "TEST" and your name. You can be seen,
chat, add friends, party and duel. **Boards, guild money, gifts and trades stay off**, because they'd hand real friends things that were made up.
Whether you're visible to others is copied from your real save and stays your choice.

What a test copy may do is `online.share` in `content/devmode.js`: `true` or `false` for each part.

## Change it without code: `content/devmode.js`
| I want to… | Change |
|---|---|
| another word, or a longer hold | `word`, `holdSeconds` |
| a new place to jump to | a line in `places`. Public places only, never anybody's home |
| another ready-made situation | a line in `starts` |
| other names or icons on the tabs | `tabs` |

A start is a list of tools to press, top to bottom: the tool's id, what to fill in, and which button if it isn't the first.
```js
{ name: 'Broke on Floor 2', about: 'Level 9, no gold, no gear.', do: [['lessons_done'], ['level', { n: 9 }], ['floor', { n: 2 }], ['gold', { n: 0 }]] },
```
The ids are in `js/dev/tools/`; `node tools/check.mjs` tells you when one is spelled wrong.

**Nothing to do for new content.** New monsters, items, boxes, floors, rooms, lessons, lines, classes and numbers show up by themselves, because the
lists are read from `content/`.

## Add a tool (a few lines of code)
Every tool is an entry in one of the files in `js/dev/tools/`. This one gives gold:
```js
{ id: 'gold', tab: 'hero', name: 'Gold', saves: true,
  fields: [{ id: 'n', number: [0, 999999], start: (D) => D.gold() }],
  buttons: [['Set', (D, v) => { D.addGold(v.n - D.gold()); return `${D.gold()} gold`; }]] },
```
What a button returns is shown as a small note. For a new system, make a file there with `export default [ … ]` and add its name to `index.js`.

| Word | What it does |
|---|---|
| `id`, `tab`, `name`, `about` | `about` can be a function, for a line that shows how things are now |
| `words` | extra words for the search |
| `saves: true` | it changes the save. Asks first in the real one, then writes it down |
| `cheat: true` | it changes what you can win. Asks first in the real save, and shuts boards, guilds and trades until a reload |
| `big: true` | asks every time, not only the first |
| `closes: true` | shuts the menu first, for something that happens on the map |
| `when: (D) => …` | only show it if this is true |
| `buttons` | `[text, (D, values) => …]`, and `{ bad: true }` behind it makes it red |
| `on` and `set` | instead of buttons: a switch. `on: (D) => isItOn`, `set: (D, v) => …` |
| `inFight: true`, `short` | also on the row of buttons in a fight, with a short name |
| `fields` | `{ id, name, start }` with `pick: (D) => [[value, 'text', 'group'], …]`, or `number: [least, most, step]`, or neither for text. `live: true` follows the real value, `small: true` lets several share a line, `changes: true` redraws the menu when picked |
| `draw: (D, redraw) => node` | anything else |

**`D` is the toolbox** (built in `js/dev/main.js`, also `crawler.dev` in the browser's console):

| | |
|---|---|
| `D.S`, `D.ST`, `D.C` | the save, stats and everything in `content/` |
| `await D.toMap()`, `D.toMapOrRoom()`, `D.toRoom(id)` | close the menu and be there |
| `D.goTo(x, z)`, `D.go(lat, lon)`, `D.beside(thing)` | jump |
| `D.spawn('goblin', { level: 5 })` | a monster near you |
| `D.do('level', { n: 9 })` | press another tool |
| `D.emit`, `D.on` | events, see [EVENTS.md](EVENTS.md) |
| `D.g`, `D.game` | what the game shares with its parts, and `window.crawler` |

**Something drawn over the map** (outlines, ranges): add an entry to `LAYERS` in `js/dev/overlay.js`. It gets a switch in Check by itself.

## If you build a new system
- **Something online?** A test copy may write nowhere in Firebase by default. That's safe, so there's nothing you must do. If testers should be able to use it,
  add its collection to `SHARE` in `js/dev/guard.js` and a line to `online.share`. If it's worth something to other players, add it to `LATER`
  in the same file, so cheats in a real save can't reach it.
- **Keeping something on the phone outside the save?** Name it `crawler-world/…`. It's then set aside while a test copy is played and put back after.
- **A wait or timer?** Use `Date.now()`, so "Skip ahead" works on it, and add it to "End every wait" in `js/dev/tools/world.js`.

## How it works
Only `js/dev/flag.js` and `js/dev/gate.js` (a few lines each) load for everybody. The rest comes when devmode is opened, so it costs other players nothing.

| | |
|---|---|
| `flag.js` | is it on, which save. `crawler-world/dev` on the phone |
| `gate.js` | the hold and the word |
| `main.js`, `panel.js` | the toolbox and the menu |
| `saves.js` | test copy at `crawler-world/save-v1/test`, moments, copies of the real save |
| `guard.js` | the lock on Firebase writes. The rules in `firebase/` are unchanged and know nothing of devmode |
| `cheats.js` | god mode, one hit and so on, inside a fight |
| `clock.js`, `gps.js` | skipping time (test copy, not online), pretend GPS |
| `overlay.js`, `report.js` | drawings over the map, frame rate, the report |
