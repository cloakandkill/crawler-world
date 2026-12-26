# Friends, parties, trades and boards

Everything social in Crawler World, how to change it, and how it plugs into the game. Guilds have their own page: [GUILDS.md](GUILDS.md). Setting up Firebase: [FIREBASE-SETUP.md](FIREBASE-SETUP.md).

## Where to change things

| I want to change | File |
|---|---|
| Numbers: party size, prizes, limits, points, prices | `content/social.js` |
| Guild prices, ranks, upgrades, contracts | `content/guilds.js` |
| Any word on a social screen | `content/social-text.js` |
| Chat stickers | `content/stickers.js` |
| How gold is earned | `content/gold.js` |
| What earns a Fan Box, and its tiers | `content/fan-box.js` |
| Duels: length, fairness, speed, prizes | `content/social.js`, `duel` |
| Party bosses: how much tougher per helper, their XP | `content/social.js`, `raid` |
| Achievements and Showrunner lines about friends | `content/social-show.js` |
| How rough the map square is, how long you stay on the map | `content/social.js`, `nearby` |
| Which Firebase project the game uses | `firebase-config.js` (empty = everyone plays alone) |
| Colours and lettering | `content/theme.js` (shared with the whole game) |
| Sizes and spacing | `css/social.css` |

After any change, run `node tools/check_social.mjs`. It lists misspelled rewards, missing words and rules that are out of date. For online saves, `node tools/cloud_test.mjs` plays two pretend phones and checks that nobody is asked about their own save.

**Lines marked RULES** are also built into the Firebase rules. After changing one:
1. `node tools/make_rules.mjs`
2. Publish the new rules (the last part of [FIREBASE-SETUP.md](FIREBASE-SETUP.md)). Until then Firebase keeps the old limit.

## What players get

- **Fist bump:** a link with your code. Whoever opens it is asked if they want to be friends with you. You can also search by name or code. Friends must accept.
- **Friendship levels:** chatting, trading, packages, votes, winning in the same party and meeting up earn points for the pair. Higher levels lower the trade fee and open stickers.
- **Care packages:** one a day to each friend.
- **Favorites:** three to give. Everyone who picked you adds to your lowest Viewer Count.
- **Chat:** with friends, your party and your guild. Text, emotes and stickers. Links can't be tapped.
- **Party:** up to six. Health bars, level, weapon, a chat, and titles that only the leader gives. When one of you beats a boss, clears a floor or earns an achievement, the others get a cut, also if they were away.
- **Going to each other:** through Backstage, the curtain in every Safe Room, to the Safe Room nearest a party member. Its own page: [PARTY-TELEPORT.md](PARTY-TELEPORT.md).
- **Trades:** offer, answer, yes. Up to three things and gold on each side, at any distance.
- **Duel:** on a friend's page. Both pick a move at the same moment, then dodge each other's. At any distance; nobody loses health, stamina or gear.
- **Party boss:** when somebody in a party fights a boss, the others on that floor get a Join button for a minute, wherever they are. The boss's health is shared and grows with each one who joins, and everybody still standing gets the full loot.
- **Fan Box vote:** friends pick one of three prizes for an hour. Then the box is sealed and waits with your other boxes, to be opened in a Safe Room. A tie, or no votes, and the show picks. About one in 40 lets you choose yourself (`youPick` in `content/fan-box.js`).
- **Top Ten:** players this week, your friends, guilds, and deepest floor. The Top Ten get a Patron Box on their next visit after the week ends.
- **Other players on the map:** everyone close by who said yes to being seen, as a hero with a pink name tag. Tap the tag to see them, bump fists or block.
- **Gold:** from fights, achievements and floors. It pays for guilds and trades, and shows in the Bag.

## How to add things

**A care package prize:** add a line to `gifts.prizes`. A bigger `weight` comes up more often.
```js
{ weight: 10, reward: { box: "quest", tier: "silver" } },
```
**An achievement with friends:** copy a line in `content/social-show.js`. The events are listed below.

**A sticker:** copy a line in `content/stickers.js`, give it a new `id`, and pick a `face`, a `prop` and a `colour`.

**A party cut for another event:** add a line to `party.cut`, then the two lines that describe it in `content/social-text.js`:
```js
"quest.done": { gold: 10 },                         // content/social.js
"said.quest.done": "{who} finished {a}",            // in the party chat
"did.quest.done": "finished {a}",                   // in the notice about your cut
```
**A friendship level:** add a line to `friends.levels`, in order of points.

**A fairer or wilder duel:** `duel.even` goes from 0 (levels and gear count fully) to 1 (nobody has an advantage). `duel.health` makes it longer or shorter: 2.2 is about ten rounds. `perfectFakes: false` stops Perfect hits from faking the other one out. Weapons, class moves and spells work by themselves, also new ones; snacks are left out.

**A gentler party boss:** lower `raid.healthPerHelper`. At 0 every helper only makes it easier; at 1 each one adds a whole boss.

### Rewards
Anywhere a file says `reward`, you can use one or more of these:

| Write | Gives |
|---|---|
| `gold: 25` or `gold: [10, 25]` | that much, or a random amount between the two |
| `xp: 20` or `xp: [10, 20]` | experience |
| `heal: 1` | full health |
| `box: "adventurer", tier: "bronze"` | a Loot Box. Types and tiers are the game's own |

## Privacy and safety

- **One switch: "Other players can see me".** Everybody is hidden until they answer the guide's question in the tutorial. It's in Menu, Being seen, and in Social.
- **While you're seen:** only while the game is open and somebody is playing. Closing it or switching apps takes you off the map at once. If the phone dies or loses its connection, it takes `nearby.minutes`.
- **Everyone else gets a rough square** about 150 metres wide. The phone works it out before anything is sent, and keeps the same square until you're well outside it, so watching for a long time gives away nothing more. On the map you stand at a made-up spot inside it.
- **Friends get the exact spot**, and it only leaves the phone while a friend is close by. The Firebase rules let nobody else read it. A second switch turns it off.
- **Your party** is apart from both. With the switch "Let my party come to me" on, people in your party right now can see where the Safe Room nearest you is, and your exact spot while you're close to each other. It works while you're hidden from everyone else. Everybody is asked once, when they're first in a party with somebody, and it's off until they say yes.
- **Hidden** also means nobody sees that you're playing. Friends can still write, and your name stays on the Top Ten.
- **Blocking works both ways:** you two disappear for each other on the map, in search, chats, trades, invites and lists. In a party or guild you share, each is a "Hidden crawler" to the other. The friendship and its chat are deleted, and open trades are called off.
- **Everyone signed in** can look up your name, code, level, floor, Viewer Count, look, guild name and, unless you're hidden, roughly when you last played. Never your email.
- **What the rules can't do:** the exact spot, chats, friend requests, trades and invites are closed to a blocked player by Firebase itself. The rough square and the public card are closed by the game's screens, so somebody who writes their own program could still read those two.

## No copies

Every thing that is traded or put in a chest gets one owner record in Firebase (`items/`). The record moves in one step with the trade or the chest slot, and only its current owner can hand it on.
- Two people tapping Take at the same moment: one gets it, the other is told it's gone.
- An older save that brings back something you gave away: the copy can't be traded or put in a chest, and is thrown out.
- The game closing in the middle of a trade: on the next start the game asks Firebase who has the thing and puts it right.

## What somebody who edits the page can still do

The game runs in the browser, so a cheater can give *themselves* gold, gear or levels, and can then trade those away. They can earn board points and renown without playing, up to the daily limit. They can't read other people's chats, saves, trades or places, change anything that belongs to somebody else, or copy a thing that has an owner record. For a game among friends that is the right trade-off. Closing the rest needs a paid server.

## Firebase's free limits

50,000 reads and 20,000 writes a day, for everyone together. The heaviest use is a full party playing at once: about 2,000 reads an hour, because each health update is read by five others. `party.statusEverySeconds` makes that slower or faster.

## How it's joined to the game

The last line of `js/game.js` loads `js/social/start.js`. That reads `firebase-config.js`; when it's empty, nothing else is loaded and the game plays alone. Otherwise it adds the Social button, Account in the Menu, the sign-in screen after "Walk", online saves, the purse in the Bag, the guild in Safe Rooms and people on the map.

| File | What it does |
|---|---|
| `js/social/start.js` | adds everything above, and passes the game's events on |
| `js/social/host.js` | what the game offers the social part (the table below) |
| `js/social/onmap.js` | draws other players and their name tags |
| `js/social/fans.js` | Fan Boxes |
| `js/social/duel.js` | duels: `duels/{pair}` holds both sides' last blow, and each phone only decides what happens to its own hero |
| `js/social/raid.js` | party bosses: wraps the game's own fight around one shared health bar, `raids/{party}` |
| `js/social/call.js` | the small card with two buttons that both use: `call(id, { text, note, until, yes, no, late })` |
| `js/systems/gold.js` | the purse: `gold()`, `addGold(n)` |
| `js/core/visible.js` | seen or hidden (next part) |

**Hooks in the game's own files** (please keep these when changing them):
- `js/game.js`: `g.beforeStart` (waited for after "Walk"), `g.covered` (true while a full screen hides the map, so it isn't drawn), and the last line
- `js/game.js` too: `g.onStage(open, play)` puts something of its own on the fight stage, and `g.fight`, when set, is used instead of `fight()` in `startFight`
- `js/ui/ui.js`: `holdBanners` can be called more than once, and `anyOpen` counts the social screen
- `js/ui/screens.js`: `MENU_ROWS`, `BAG_PANELS` and `ROOM_PANELS`
- `js/systems/loot.js`: `addItem` can take an `id` · `js/systems/show.js`: `S.viewers.fans` · `js/core/save.js`: `replaceSave(text)`

### The guide's question: be seen, or hide?
One setting, `S.settings.visible`, shared by the lesson in `content/guides.js` and the switch in the game: `null` = not asked (hidden), `true`, `false`. `js/social/start.js` sets `crawler.g.has.players` when online play is on, and only then does the guide ask. To change it from code:
```js
import { visible, setVisible, canBeSeen } from './core/visible.js';
setVisible(true);   // or false. Saves it, announces visible.changed, and the map follows at once
canBeSeen();        // 'alone' = no online play · 'signin' = the answer counts once they sign in · 'ready'
```

### The guild in Safe Rooms
The spare door in every Safe Room (`ROOM_DOORS`) leads to the guild: its hall, or the desk where charters are sold. The notice board (`ROOM_PANELS`) has a row for it too. Charters, hall upgrades and the chest only work inside a Safe Room; `needsSafeRoom` in `content/guilds.js` changes that.

### The parts, for joining it to something else
`js/social/index.js` is the only file to import. The rest never touches the game directly.

```js
import * as SOC from './social/index.js';
SOC.init(host);                       // once
SOC.start(net.db, user.uid);          // after sign-in (js/net.js, js/auth.js)
SOC.event('boss.beaten', { label: 'The Rent Collector' });   // every game event
SOC.here({ lat, lon }, playing);      // every second: where the hero is, and whether somebody is playing
SOC.perks();                          // { xp: .1, gold: .03, heal: .15, viewers: 75 }
SOC.mapPeople();                      // who to draw on the map
SOC.open('party');                    // people, party, guild, chats, trade, top
SOC.fanVote([{ name, sub, tier, raw }, …]);
await SOC.stop();                     // before signing out
```
**The host** is what the game offers in return:

| Name | What it does |
|---|---|
| `me()` | `{ name, code, level, floor, viewers, gold, hp (0 to 100), weapon, look, cls }`. `code` is 6 capital letters or numbers |
| `gold(n)` | adds, or takes when negative. Gives back `false` if there isn't enough |
| `bag()` | what can be handed over: `[{ iid, name, sub, tier, icon }]`. `iid` is a long random id each thing keeps for life |
| `takeItem(iid)` | removes it and gives back its data, or `null` |
| `giveItem(data, iid)` | adds it. `false` if the game doesn't know such a thing |
| `showItem(data)` | `{ name, sub, tier, icon }`, or `null` |
| `give(reward, why)` | hands out a reward line and gives back a short text like "25 gold" |
| `visible()` | whether other players may see you |
| `nearDoor(metres)`, `route()`, `trip()` | the closest Safe Room, the way you're walking by tapping, and the visit you're on. For Backstage |
| `inSafeRoom()`, `busy()` | true or false. `busy` means in a fight |
| `store()`, `save()` | an object inside the save for the social part, and saving it |
| `toast(text)`, `badge(n)`, `emit(event, facts)` | a notice, the number on the Social button, an event for the Showrunner |
| `avatar(look, size, uid)` | a portrait as HTML |
| `fanBox(things, winner, votes)` | puts a sealed Fan Box with the others and gives back its name. `things` are the three `raw`s, `winner` which one won |
| `opened(bool)`, `ready()` | the social screen opened or closed · false while an invite link should wait (title, opening) |

**Events it sends to the game:** `friend.added`, `friend.level`, `favorite.given`, `favorite.got`, `gift.sent`, `gift.opened`, `party.started`, `party.joined`, `party.cut`, `guild.founded`, `guild.joined`, `guild.level`, `guild.gave`, `hall.upgraded`, `chest.put`, `contract.done`, `trade.done`, `topten.placed`, `vote.opened`, `vote.cast`, `vote.decided`. Use them in achievements and Showrunner lines like any other event.

## Where the ideas came from

EPIC gave the friends, chat, gifts, trades and boards. How the rest works is loosely based on the Dungeon Crawler Carl books: bumping fists before you can chat, a leader who hands out titles, sharing experience, a guild charter bought with gold, one common hall with upgrades everyone shares, favorites, fan votes and a top ten. The words, names and drawings here are our own.
Read on December 25, 2026: dccdatabase.com (Party, Guilds, Chat, Ratings, Safehome Yolanda), chapter-summaries.com (books 3 and 5), manatoastmedia.com (book 3), crawlerscookbook.com (glossary), dungeoncrawlercarlwiki.com (floor rules), tvtropes.org, cinemablend.com (fan votes).
