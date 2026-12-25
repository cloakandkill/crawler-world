# Party teleport: Backstage

Every Safe Room has a curtain marked **Backstage**. Tap it, pick somebody in your party, run through
the show's corridor, and you come out in the Safe Room nearest them. Step outside and tap your way over.

## Playing
1. Be in a party (Social > Party). The first time somebody else is in it, the game asks each of you
   whether your party may come to you. Change it any time on the Party screen or under Being seen.
2. In any Safe Room, tap **Backstage**, then **Go** next to a name.
3. Outside, you walk by tapping, also if you normally walk for real. Your own steps don't move you there.
4. **Go home**: the button on the map, or Backstage in any Safe Room.

| What if… | Then |
|---|---|
| they're on a floor you've finished | you visit that floor. Your own waits: its to-do list, timer and boxes stay as they were. No taking the stairs while visiting |
| they're deeper than you've been | no. You have to get there yourself |
| there's no Safe Room near them | the screen says so. Rooms are looked up around them, so walking a little helps |
| they close the game while you're there | you can stay, or go home |
| you leave the party, are removed, or one of you blocks the other | you're taken home within seconds |
| you close the game while visiting | you're still there next time, for `hours`. After that you're home |
| you're out of stamina | you can still walk there. Any Safe Room fills it up again, also the one you came out of |

## Change it
| I want to change | File |
|---|---|
| every word, the names on the doors, what's said on the way, how long the run takes | `content/backstage.js` |
| visiting other floors, or only your own (`otherFloors`) | `content/backstage.js` |
| how long a visit lasts (`hours`), or switch it all off (`on`) | `content/backstage.js` |
| how near a Safe Room must be, how often places are sent | `content/social.js`, `party.come` |
| the switch, the question, the notices | `content/social-text.js`, everything starting with `come.` |
| achievements and Showrunner lines | `content/social-show.js`: events `party.jump`, `party.visited`, `party.home` |
| where the curtain stands, its colours | `content/safe-rooms.js`: `{ use: 'backstage', job: 'backstage', at, turn, main, accent }` |
| the corridor's look | `css/backstage.css` |

Look at the screen and the corridor without playing: [`backstage.html`](../backstage.html).

**Another door sign:** add a word to `doors`. **Another line on the way:** add it to `going` or `returning`.
`party.come.minutes` is marked RULES: after changing it, the Firebase rules must be published again
([FIREBASE-SETUP.md](FIREBASE-SETUP.md)).

## What it shares
One record per player, `mates/{uid}` in Firebase, made by `js/social/mates.js`:

| Field | What | When |
|---|---|---|
| `d`, `r` | the Safe Room nearest you, and which kind of room | only with the switch on, and never while you're visiting somebody |
| `c`, `w` | your exact spot, and the way you're walking | only while a party member is close by on the same floor, or while you're visiting |
| `f`, `p`, `h`, `x` | floor, party, whose place you're visiting, and when it runs out | |

It exists only while you play, is replaced each time and never kept, and runs out after `minutes`. Closing
the game deletes it at once.

**Who can read it is decided by Firebase, not by the screens** (`match /mates` in `firebase/template.rules`):
only people who are in the same party at that moment, never when either of you blocked the other. Somebody
visiting you can't give you away either: whoever you blocked can't read your visitor's record. While
visiting, a player isn't shown to anybody outside the party. `tools/rules.test.mjs`, part `mates`, tries
outsiders, friends outside the party, ex-members, removed members and blocked players.

A Safe Room near your home still says roughly where you live. That's what the question and the switch say,
in plain words. If you change what's shared, change `come.explain` and `come.ask.text` too.

## In the code
| File | What |
|---|---|
| `js/social/mates.js` | what's shared, and reading what the others share |
| `js/systems/trip.js` | the visit itself, kept in the save as `S.trip`. `LINK` is how the online side plugs in |
| `js/ui/backstage.js` | the screen and the corridor |
| `js/game.js` | `g.jump(mate)` and `g.goHome()` |
| `js/floor.js` | `clearStreet()`, and keeping the door you came out of on the map |
| `js/walk.js` | `ME.away`: GPS doesn't move the hero |
| `js/social/onmap.js` | party members walking on the map |
