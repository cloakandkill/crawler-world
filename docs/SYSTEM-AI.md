# The System AI

The voice of the show has a face, a button and a menu. The code and the older docs call it the Showrunner; players see "System AI".

| I want to change | File |
|---|---|
| Its button, menu, lines after an update, and how many of anything | `content/system-ai.js` |
| What an update brought | `content/patch-notes/` ([Patch notes](PATCH-NOTES.md)) |
| What it shouts while you play | `content/showrunner.js` |
| Sizes and spacing | `css/system-ai.css` |
| Its eye | `theme.js`, `showrunner` |

**Look without playing:** [`system.html`](../system.html) shows the menu, the patch notes and the announcement after 1, 3 or 12 updates.
After a change, run `node tools/check.mjs`.

## What it does
- **The button** sits at the bottom, next to Boxes, also in Safe Rooms. Its number is how many updates you haven't read.
- **The menu:** where you are, your goal (tap it and the camera looks that way), patch notes, past announcements, the show, settings.
  The last two open the screens the game already had.
- **Patch notes:** newest first, unread ones marked. Opening the screen counts as reading them all.
- **Past announcements:** its last remarks, achievements, level ups and update news, also those you couldn't see because a screen was open.
- **After an update** it says once what changed since this player last played. One update shows its lines, several show their titles.

## Change something
**A line it says when you open the menu:** add to `menu.hello`.
```js
{ say: 'Your health is in the red. I’ve told the audience not to get attached.', if: { health: '<=25' } },
```
`if` can use `floor`, `level`, `health` (0 to 100), `unread` (updates) and `left` (days left). Lines that fit an `if` come up most of the time.

**A menu row's words:** `menu.rows`. Delete a row to take it away. **A new row from code:**
```js
import { SYSTEM_ROWS } from './ui/system-ai.js';
SYSTEM_ROWS.push(() => ['star', 'Pets', 'Two, both asleep', openPets]);   // icon, name, small line, what it opens
```
**No announcements at all:** `news.on: false`. The number on the button stays.
**Which remarks are remembered:** `said.keep` and `said.skip` (event names from [EVENTS.md](EVENTS.md)).

## A new version
While somebody plays, the game looks for a newer version every few minutes. When there is one:
- the System AI button gets a small **New** mark, which covers nothing and stays until they reload
- its menu has **New version** at the top, with **Reload**
- a short note comes up now and then. Never in a fight, box, banner, lesson, conversation, chase or menu, and it goes at once when one begins

Words and times are `update` in `content/system-ai.js`: `note: null` leaves only the mark, `againMinutes: 0` says it once.
**Try it:** Devmode > Replay > Announcements > New version. The code is `js/update.js`.

## When the announcement comes
It waits until nothing else is going on: no fight, chase, lesson, banner, speech, menu, opening, floor card or vehicle pause, on the map or in a
Safe Room, and a few seconds after you start. While it's up, nothing on the map can be tapped, and banners and remarks wait their turn.

- **Somebody new** hears nothing: they have missed nothing.
- **A save from before this existed:** the game looks at the newest time in the save and announces what came after it.
- **Two phones, one account:** what you've been told travels with the save.
- **No signal:** `sw.js` keeps the last copy of the notes. With no copy at all, it is announced the next time there's a signal.
- **An old file in a cache:** the notes are asked for with the build number in the address, and a note for a build this phone isn't running yet
  is kept back until it is. A note that turns up late is still announced, because notes are remembered by name.

## For code
| File | What |
|---|---|
| `js/systems/system-ai.js` | `load()`, `notes()`, `unread()`, `untold()`, `told(list)`, `read(list)`, `heard(kind, text, why)`, `said()` |
| `js/ui/system-ai.js` | `open()`, `patchNotes()`, `past()`, `announce(list)`, `start(game)`, `SYSTEM_ROWS` |
| `js/ui/ui.js` | `HEARD.push((kind, text, why) => {})` hears every remark and banner · `dockBadge('system', 3)` |
| `js/game.js` | the `SY.start({ … })` block: `quiet` decides when the moment is right |

In the save: `S.ext.system = { notes: { name: 1 told, 2 read }, said: [[time, kind, text]] }`. A new full-screen thing belongs in `anyOpen` in
`js/ui/ui.js`; then the announcement keeps out of its way too.
