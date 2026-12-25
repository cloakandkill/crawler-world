# Stats, stamina, mana and spells

Every number is in **`content/stats.js`**; spells are in `content/spells.js`. Change one, reload, then run
`node tools/check.mjs`: it plays every boss with eight ways of spending points and says when one is hopeless.

## The five stats
Everybody starts with 4 in each, "exactly average", and gets **3 points for every level** after the first.
At 4 a stat changes nothing. Each point above that gives:

| Stat | One point gives |
|---|---|
| Strength | 2% damage when you swing, stab or punch · 2% armor |
| Constitution | 3 health · 1.5 stamina · 3% faster healing between fights |
| Dexterity | 1.2% more time to dodge (up to 60%) · 1.5% damage when you throw · 0.3% chance to hit double · 0.8% quicker (chases, leaving a fight) · 1.2% harder to notice |
| Intelligence | 1 mana (your mana *is* your Intelligence) · 1.4% spell damage · new spells at 7, 11 and 16 |
| Charisma | 2.5% more viewers · 1.2% chance a monster likes you and misses its first turn (not bosses) · 0.6% chance of a fan's Loot Box · 2% better prices |

Points are spent on the Stats screen (tap your level). Nothing is final until **Confirm**, and in any Safe Room
you can take all your points back for free (`takeBack`). Points aren't stored as a pile: the game counts
`perLevel × (level - 1)` minus what you've spent, so older saves had theirs waiting.

### Change something
- **What a point gives:** the numbers in `gives`. The most an effect can reach: `most` in `effects`.
- **Give a stat a new effect that exists:** move it from one stat's `gives` to another's.
- **A brand new effect:** add it to `gives` and to `effects`, then use `ST.effect('yourword')` in the code. It shows on
  the Stats screen by itself.

### Stats on gear
In `content/items.js`, on any weapon or armour: `stats: { charisma: 1 }`. That's the Bronze number; it is multiplied by
the tier and rounded, so 1 becomes 2 at Gold, 3 at Legendary, 4 at Celestial. Put 2 on things that only come out at Gold or better.

### Stats from a class, a species or anything else
```js
import * as ST from './core/stats.js';
ST.SOURCES.push({ id: 'class', name: 'Class', stats: () => ({ strength: 3, charisma: -1 }), spells: () => ['heal'] });
```
`stats` and `spells` are asked every time, so return `{}` / `[]` when there's nothing. It gets its own line on the Stats screen
("4 to start · 6 points · 3 class"). Minus numbers work.

**How big should they be?** A level is worth 3 points. Suggested: a **class** adds up to 3 in all, a **species** up to 5 in all,
with a minus somewhere on the ones that add more. (In the books a race moves about 10 points.) Use `leans` in
`content/classes.js` and `species.js` as the guide, best first. The checker knows the word `stats` in both files.
The Bag has no limit, so "carries more" is not a power.

## Armor
Your armor stops a **share** of every hit, never a fixed amount:

`share stopped = armor / (armor + the monster's power)`, and never more than 75%.

| Your armor, next to the monster's power | It stops |
|---|---|
| a quarter of it | 20% |
| half of it | 33% |
| the same | 50% |
| twice as much | 67% |
| three times or more | 75% |

So better gear always helps, a big hit stays bigger than a small one, and four quick stings add up to one big one. A half dodge takes
40% off, whatever you wear. Monsters gain power as they level, so old armor slowly fades.

- **Monsters hurt too much, or too little:** `fights.armour.worth` in `content/settings.js`. Lower means they hurt more.
- **Nobody should shrug off more than this:** `most`, next to it.
- **One monster:** its `power` in `content/monsters.js`.
- **A magic item, class or food that gives armor:** let it add to `ST.armour()` (or `armour` in a gift) and all of this follows. For
  "takes less damage", multiply in `hurtTimes()` in `js/systems/gifts.js`; never subtract a fixed number from a hit. That is what
  made heavy armor turn most hits into 1 before December 25.
- **Check it:** `node tools/check.mjs` prints what one hit does at each floor's levels, from no gear to platinum, and warns when hits come to
  almost nothing.

Your hits on monsters work the old way: each point of *their* armor takes `monsterArmour` (.4) off. Theirs is small, so it never matters much.

## Stamina
A full bar is 100, plus Constitution. An ordinary fight takes about 10, a boss 25 to 45.

| | Takes |
|---|---|
| An attack or a spell | 2 |
| Each dodge you try | 1.5 |
| Walking by tapping | 2 for every 100 metres |
| Sneaking, or sprinting from a chase, by tapping | 2 or 3 more for every 100 metres (`content/stealth.js`) |
| Walking for real (GPS), running from a fight, practice monsters | nothing |

**Empty** means no dodging and attacks worth 60%, until you rest. You can still walk by tapping, so nobody gets stuck. The game
warns at a quarter of the bar and again at nothing. Stamina is part of the save: reloading, or switching between tapping and
GPS, changes nothing.

## Resting
Sitting down in a Safe Room always fills stamina and mana. It also heals you completely, but once that has happened, the next
full heal is `healEveryMinutes` (30) later. The clock keeps going while the game is closed. Health still comes back slowly while you walk
around (`restPerMinute` in `content/settings.js`, about 16 minutes from nothing), so waiting out the 30 minutes never leaves you stuck.

## Mana and spells
Mana fills by itself in 2 minutes of walking around, plus 1 each turn of a fight. Spells are cast from the Magic button, ignore
armor, and use the same closing ring as weapons. To add one, copy a line in `content/spells.js`; the words are explained at the top.

## Food, drink and boosts
Any entry in `snacks` (`content/items.js`) can have one or more of these:

```js
strong_tea: { name: 'Strong Tea', stamina: .3, heals: .1, boost: { minutes: 10, stats: { strength: 3 } }, icon: 'can', colour: '#c88a4a', shop: true, about: '…' },
```
`heals`, `stamina`, `mana` are shares of the bar. A boost wears off after real minutes; having the same one again starts its time over
instead of adding up. `shop: true` without `chance` keeps it out of Loot Boxes. They all show in the Bag under Snacks and fit in quick slots.
What Safe Room keepers sell is written the same way, in `content/food.js`: [ADD-FOOD.md](ADD-FOOD.md). Only one food boost runs at a time: a new one takes the old one's place.

## For code
`js/core/stats.js`, imported as `ST`:

| Call | What |
|---|---|
| `ST.stat('charisma')`, `ST.effect('charm')` | a stat with everything added up · what it's good for now |
| `ST.stamina()`, `ST.maxStamina()`, `ST.setStamina(n)`, `ST.tired()` | the bar |
| `ST.tire(n, 'race')` | use some stamina; says `stamina.low` and `stamina.empty` when it should |
| `ST.mana()`, `ST.maxMana()`, `ST.setMana(n)` | the same for mana |
| `ST.canEat(id)`, `ST.eat(id)` | use a snack from the bag. Gives back `{ health, stamina, mana }` |
| `ST.boost({ id, name, minutes, stats })`, `ST.boosts()` | start a boost · the ones running |
| `ST.rest()`, `ST.healWait()` | a Safe Room rest · milliseconds until it heals again |
| `ST.buyPrice(gold)`, `ST.sellPrice(item)` | prices with this player's Charisma |
| `ST.spend({ strength: 2 })`, `ST.pointsLeft()`, `ST.takeBack()` | points |
| `ST.worthIt(level)` | what a monster of that level is worth to you, 1 down to `fights.outgrown.least` |
| `ST.XP_TIMES.push(() => 1.2)`, `ST.FOE_TIMES.push(() => ({ power: 1.2, health: 1.1 }))` | multiply all XP · make ordinary monsters tougher ([the days](DAYS.md) do both) |

After changing any of these, call `save()`. Events: `stats.spent`, `stats.reset`, `stamina.low`, `stamina.empty`, `boost.started`,
`spell.cast`, `fight.charmed`, `gear.sold` ([EVENTS.md](EVENTS.md)).

## From the books, and what we changed
Read on December 25, 2026. "One source" means only one page said it.

| In the Dungeon Crawler Carl books | In Crawler World |
|---|---|
| Strength, Constitution, Dexterity, Intelligence, Charisma. A hidden Wisdom nobody can change | the same five; no Wisdom |
| People start with about 3 to 5 in each; 4 is exactly average (one source for "exactly") | everybody starts at 4 |
| 3 points a level | the same |
| Points can only be spent after choosing a race and class on the Third Floor, in a safe room | **changed:** any time you're not in a fight. Two floors of points you can't touch is no fun on a phone. Taking them *back* needs a Safe Room |
| Strength: melee damage, lifting | melee damage, and how well you carry your armor |
| Constitution: health pool, stamina, recovery, and a shorter wait between potions (one source) | health, stamina, recovery. No potion wait, because we have none |
| Dexterity: agility, reflexes, balance, fine work (one source) | time to dodge, throwing, double hits |
| Intelligence: mana equals it one to one, and it sets how fast mana returns: 1 an hour at 3, 1 a minute at 17 | mana equals Intelligence. **Changed:** it always fills in 2 minutes, or low Intelligence would never cast twice |
| Charisma: charms monsters and shopkeepers, not other crawlers (one source) | the same, plus viewers and fans, because this is a show |
| 100 in one stat: choose one of three permanent upgrades (one source) | not yet. Nobody gets there before level 33 |
| Gear, races, classes and daily buffs change stats, by a number or a percentage | gear, classes, species and food, by a number |
| Skills level up by use, to 15, or 20 with some classes and races. They're separate from stats | in the game: [SKILLS.md](SKILLS.md) |
| Bag: no limit, no time passes in it, sorts itself into tabs, a New tab, stacks to 999, ten quick slots | see [BAG.md](BAG.md) |

Uncertain: no source gives a formula for health, damage or prices, so all of those numbers are ours. Stamina as a bar is Jaden's idea, not the books'.

Sources: dccdatabase.com (Player Stats, Crawler, Inventory, Heads-Up Display, Skills, Health), dungeoncrawlercarl.nl (the five stats,
leveling, Intelligence, the HUD), nullsheen.com (The Math of the Crawl, which is about the tabletop game). The two fan wikis on fandom.com and wikioasis.org couldn't be read.
