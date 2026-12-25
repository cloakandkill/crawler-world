# Skills: getting better by doing

Hit things with a club and you get better with clubs. Every skill starts by itself the first time you do the thing, goes to
**15** (or **20** with a class made for it), and teaches something new at **5, 10 and 15**. In the books it works the same way:
skills are apart from stats, grow by use and stop at 15, or 20 with the right class.

- **Everything you can change:** `content/skills.js`. The top of the file explains every word.
- **Look at them without playing:** open `skills.html` (`?level=10`, `?show=dodge`).
- **After a change:** `node tools/check.mjs`. It catches typos and plays fights with every skill at 5, 10 and 15.
- **In the game:** tap your level for Stats, then **Skills**. Tap a skill to see what it teaches.

## Change something
| What | Where |
|---|---|
| How fast they all grow | `pace`. Lower `base` = faster. The checker prints how many hits 5, 10 and 15 take |
| How fast one grows | `xp` in its `trains` |
| What each level gives | `gives`: `.02` = 2% a level |
| What it teaches at 5, 10, 15 | `gifts` |
| How much weak monsters teach | `gap` |
| Which classes go to 20 | a weapon skill: every class that `likes` that kind of weapon. The others: `further` |
| What counts as small enough to stomp on | `SMALL`, at the top |

## Add a skill
Copy one in `list`, give it a new id, and change:
1. `trains`: when it grows. Any event in [EVENTS.md](EVENTS.md) works, with `if` as in achievements.
2. `gives`: what every level adds. Either `effects` (the words in `content/stats.js`, such as `dodge` or `prices`) or
   `does` (the pieces at the top of `js/systems/gifts.js`, the same ones classes use).
3. `gifts`: three things, each with a name and one plain sentence.

```js
night_owl: { from: 'ours', name: 'Night Owl', icon: 'eye', ink: 'violet', about: 'Bed is for people with a door.', how: 'Beat bosses.',
  trains: [{ on: 'boss.beaten', xp: 25 }], gives: { effects: { crit: .002 } },
  gifts: { 5: { name: 'Wide Awake', about: '3% more chance to hit twice as hard.', effects: { crit: .03 } }, 10: { … }, 15: { … } } },
```
It shows on the Skills screen, in the news and in the checker by itself. A piece used in `gives.does` for the first time needs
a sentence in `SAY` (`js/systems/skills.js`), so the screen can say what it does; the checker tells you.

## How it behaves
- Practice monsters teach nothing. A perfect tap teaches more than a miss, and a monster far below you teaches a fifth.
- What goes up in a fight is said after it: a small note, or a big poster for 5, 10 and 15. The new power works from the next fight.
- Walking: real steps teach Pathfinder six times what tapping does. How fast you walk never matters, and a vehicle counts for nothing.
- Somebody who played before skills existed starts with a little in their weapon, Dodge and Pathfinder (`headStart`).
- Kept in the save as `S.ext.skills = { xp: { dodge: 212 } }`. Levels are worked out from that, so changing `pace` moves everybody.

## For code
`js/systems/skills.js`: `levelOf('dodge')`, `train('dodge', 5)`, `known()`, `giftsOf(id)`. Events: `skill.learned`, `skill.up`, `skill.gift`.
Two doors anybody can use the same way: `ST.MORE.push((effect) => number)` and `GIVERS.push({ key, does })`.

Not here yet: traps (Find Traps), night (Night Vision), and spells that level up, which come with magic in [FEATURES.md](FEATURES.md).
Find Crawler is left out on purpose: other players show only as their own settings allow.
