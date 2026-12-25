# Friends, parties, trades and boards

Everything social in Crawler World, how to change it, and how it plugs into the game. Guilds have their own page: [GUILDS.md](GUILDS.md). Setting up Firebase: [FIREBASE-SETUP.md](FIREBASE-SETUP.md).

## Where to change things

| I want to change | File |
|---|---|
| Numbers: party size, prizes, limits, points, prices | `content/social.js` |
| Guild prices, ranks, upgrades, contracts | `content/guilds.js` |
| Any word on a social screen | `content/social-text.js` |
| Chat stickers | `content/stickers.js` |
| Colours and lettering | `content/theme.js` (shared with the whole game) |
| Sizes and spacing | `css/social.css` |

After any change, run `node tools/check_social.mjs`. It lists misspelled rewards, missing words and rules that are out of date.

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
- **Trades:** offer, answer, yes. Up to three things and gold on each side, at any distance.
- **Fan Box vote:** friends pick one of three prizes for an hour. A tie, or no votes, is your pick.
- **Top Ten:** players this week, your friends, guilds, and deepest floor. The Top Ten get a Patron Box on their next visit after the week ends.
- **Sharing where you are:** three switches (friends, party, guild), all off at the start.

## How to add things

**A care package prize:** add a line to `gifts.prizes`. A bigger `weight` comes up more often.
```js
{ weight: 10, reward: { box: "quest", tier: "silver" } },
```
**A sticker:** copy a line in `content/stickers.js`, give it a new `id`, and pick a `face`, a `prop` and a `colour`.

**A party cut for another event:** add a line to `party.cut`, then the two lines that describe it in `content/social-text.js`:
```js
"quest.done": { gold: 10 },                         // content/social.js
"said.quest.done": "{who} finished {a}",            // in the party chat
"did.quest.done": "finished {a}",                   // in the notice about your cut
```
**A friendship level:** add a line to `friends.levels`, in order of points.

### Rewards
Anywhere a file says `reward`, you can use one or more of these:

| Write | Gives |
|---|---|
| `gold: 25` or `gold: [10, 25]` | that much, or a random amount between the two |
| `xp: 20` or `xp: [10, 20]` | experience |
| `heal: 1` | full health |
| `box: "adventurer", tier: "bronze"` | a Loot Box. Types and tiers are the game's own |

## Privacy and safety

- **Where you are** only leaves the phone when a switch is on. It goes out as a map square about 150 metres wide, lasts 10 minutes, and replaces the one before it, so there is no trail. Only people in that group who also share can see it. On the map they appear at a made-up spot inside the square.
- **Exact spot** is a second switch with its own warning. It turns itself off when the game closes, and each update runs out after 3 minutes.
- Sharing with a party or guild pauses by itself while it contains somebody you blocked.
- **Blocking** ends the friendship, deletes the chat, calls off open trades, hides what they write in a shared party or guild, and stops new requests.
- **Everyone signed in** can see your name, code, level, floor, Viewer Count, look, guild name and roughly when you last played. Never your email or where you are.

## No copies

Every thing that is traded or put in a chest gets one owner record in Firebase (`items/`). The record moves in one step with the trade or the chest slot, and only its current owner can hand it on.
- Two people tapping Take at the same moment: one gets it, the other is told it's gone.
- An older save that brings back something you gave away: the copy can't be traded or put in a chest, and is thrown out.
- The game closing in the middle of a trade: on the next start the game asks Firebase who has the thing and puts it right.

## What somebody who edits the page can still do

The game runs in the browser, so a cheater can give *themselves* gold, gear or levels, and can then trade those away. They can earn board points and renown without playing, up to the daily limit. They can't read other people's chats, saves, trades or places, change anything that belongs to somebody else, or copy a thing that has an owner record. For a game among friends that is the right trade-off. Closing the rest needs a paid server.

## Firebase's free limits

50,000 reads and 20,000 writes a day, for everyone together. The heaviest use is a full party playing at once: about 2,000 reads an hour, because each health update is read by five others. `party.statusEverySeconds` makes that slower or faster.

## Joining it to a game

`js/social/index.js` is the only file the game imports. The rest never touches the game directly.

```js
import * as SOC from './social/index.js';
SOC.init(host);                       // once
SOC.start(net.db, user.uid);          // after sign-in (js/net.js, js/auth.js)
SOC.event('boss.beaten', { label: 'The Rent Collector' });   // every game event
SOC.gps(lat, lon);                    // real GPS only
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
| `inSafeRoom()`, `busy()` | true or false. `busy` means in a fight |
| `store()`, `save()` | an object inside the save for the social part, and saving it |
| `toast(text)`, `badge(n)`, `emit(event, facts)` | a notice, the number on the Social button, an event for the Showrunner |
| `avatar(look, size, uid)` | a portrait as HTML |
| `fanPrize(raw)` | hands out a Fan Box prize |

**Events it sends to the game:** `friend.added`, `friend.level`, `favorite.given`, `favorite.got`, `gift.sent`, `gift.opened`, `party.started`, `party.joined`, `party.cut`, `guild.founded`, `guild.joined`, `guild.level`, `guild.gave`, `hall.upgraded`, `chest.put`, `contract.done`, `trade.done`, `topten.placed`, `vote.opened`, `vote.cast`, `vote.decided`. Use them in achievements and Showrunner lines like any other event.

## Where the ideas came from

EPIC gave the friends, chat, gifts, trades, nearby switch and boards. How the rest works is loosely based on the Dungeon Crawler Carl books: bumping fists before you can chat, a leader who hands out titles, sharing experience, a guild charter bought with gold, one common hall with upgrades everyone shares, favorites, fan votes and a top ten. The words, names and drawings here are our own.
Read on December 25, 2026: dccdatabase.com (Party, Guilds, Chat, Ratings, Safehome Yolanda), chapter-summaries.com (books 3 and 5), manatoastmedia.com (book 3), crawlerscookbook.com (glossary), dungeoncrawlercarlwiki.com (floor rules), tvtropes.org, cinemablend.com (fan votes).
