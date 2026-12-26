# The whole game: what the books have, and what we build next

What the Dungeon Crawler Carl books put in a dungeon, when each thing turns up there, how the books pace it, and the
order to build it in Crawler World. **Just want the order? [Go to the build order](#the-build-order).**

How to read it:
- **[2]** two or more sources agree · **[1]** one source only · **(ours)** our own idea, not from the books · **?** nobody says
- Kinds, item types and rules may come from the books. Looks, written lines and individual characters are ours ([CREATURES.md](CREATURES.md)).
- Read on fan sites and chapter summaries, December 25, 2026. None is official: where they and the books differ, the books win.

---

## 1. How the books pace it

| Floor | Time | Level of the two leads | Ordinary monsters | Bosses | What's new to learn |
|---|---|---|---|---|---|
| 1 | 5 days [2] | 1 → 10 [2] | 1 to 5, a few 7 [2] | neighborhood 7 to 9, borough 15 [2] | fights, boxes, Safe Rooms, achievements, first spell, bombs, boss maps, viewers |
| 2 | 6 days [2] | 10 → 13 [2] | 2 to 8 [2] | neighborhood 9 or 10 [2] | followers, **first pet**, spellbook club |
| 3 | 8 days [2] | 13 → about 20, then 27 and 26 in the finale [1] | 8 to 16 [2] | neighborhood 19, city 85 [2] | **species, class, stat points, quests, towns, shops, clubs, personal space** |
| 4 | ? | 27 → 41 [2] | 1 to 22 [1] | neighborhood 40, city 90 [1] | **crafting tables, joined party space, training room**, sponsors, top ten and bounties |
| 5 | 15 days [1] | 41 → 47 [1] | 11 to 41 [1] | 45 to 53 [1] | vehicles, castles to take, table levels 4 |
| 6 | 17 days [1] | 47 → 55 and on [1] | 50 and up [1] | borough 65, a country boss [1] | **guilds, subclasses, tier 2 room upgrades**, hunters, a clock on Safe Room time |
| 7 | skipped in the books [2] | | | | a race through tubes |
| 8 | 21 days [1] | ? | ? | up to 125 [1] | monsters as cards: a deck of six |
| 9 | 30 days ? [1] | 81 by book 7 [1] | ? | ? | team war for a castle |
| 10, 11 | ? | ? | ? | floor bosses begin [1] | vehicle races, a parade |

Crawlers left: under 13 million at the start, 1.29 million after Floor 1, about 700,000 on Floor 3, 85,000 on Floor 6 [2].

### What that teaches
1. **One big new system a floor, two at most.** Floor 3 is the exception, and the books can afford it because readers don't have to press anything. *We spread Floor 3 out: the personal space waits until you've chosen a class and been to a settlement.*
2. **Levels come in jumps, not a slope.** Floors 1, 3 and 4 give 10 to 14 levels. Floors 2 and 5 give 3 to 6 and hand out *tools* instead. A floor with few levels needs a new toy: a pet, a vehicle.
3. **The big jump comes from the finale**, not from grinding: about six levels at once at the end of Floor 3.
4. **A boss is 2 to 6 levels above what lives there; one per floor is hopeless on purpose.** The hopeless one is a story, not a fight.
5. **Early gear stays.** Their first cloak and gauntlet are still worn on Floor 5, *upgraded*. So upgrades matter more than replacements.
6. **Time is spent, not health.** Resting, cooldowns of 5 to 30 hours, and the floor's clock are the real price.
7. **Money starts on Floor 2 and matters from Floor 3**: a room costs about 40,000 to 50,000, a guild 500,000. Ten to one.

### How Crawler World compares now
| | Books | Here | Do |
|---|---|---|---|
| Leaving Floor 1 | level 10, days in | 10 on its last day ([Leveling pace](PACE.md)) | done |
| Leaving Floor 2 | 13 | 13 on its last day | done |
| Leaving Floor 3 | 27 | its monsters stop at 19, so XP runs thin past 20 | a **finale quest** worth 5 levels, instead of more hunting |
| Highest level | 81 by Floor 9 | `maxLevel: 40` in `content/settings.js` | raise before Floor 5 opens |
| Loot tier you usually see | bronze and silver on Floors 1 and 2, gold on 3, platinum on 4 [1] | nearly all Bronze, by Jaden's wish ([Loot odds](LOOT-ODDS.md)) | keep; add *kinds* of box, not more tiers |
| Drops | materials from nearly every monster [2] | a box from 1 in 5 | materials, with crafting |
| Bosses | one per neighborhood, a map each [2] | the same, with maps | done here |
| Guilds | Floor 6 | any floor from level 3 | keep: with three friends, waiting until Floor 6 is no fun |

---

## 2. Every feature

### Boss maps  ·  Floor 1  ·  [BOSS-MAPS.md](BOSS-MAPS.md)
Without one, your map is fog except where you've walked; Safe Rooms show through [2]. Every fighter gets a copy [1].

| Boss | Its map | What it shows in the books | How far in the books | Here |
|---|---|---|---|---|
| Neighborhood | Neighborhood Map [2] | lifts the fog: halls, monsters, places | about a square mile [2] | 1 mile across |
| Borough | Borough Field Guide [2] | which monsters live in each nearby quarter, and their levels. Not the halls [2] | "nearby" quarters, no number | 3 miles across (our number) |
| City | Map of the Stars [2] | where every boss and named somebody is, with a description [2] | "a large area", no number | 10 miles across (our number) |
| Province | ? | ? | ? | later: guide and stars, 30 miles (ours) |
| Country | Treasure Map [2] | magic gear, and how good it is [1] | "the area" | later, with treasure to find |
| Floor | ? | ? | ? | later |

### Personal space  ·  Floor 3
- **Books:** bought from a Safe Room's keeper for 40,000 to 50,000 [2]. One door in every Safe Room leads to it. Five sizes [2]: **1** one room and five plain tables · **2** a better kitchen · **3** training room, and it can be joined · **4** ? · **5** a second storey and a room for your manager. Upgrades belong to whoever bought them [2].
- **Upgrades there:** bed (a full rest in two hours and a bonus for 30) [1], shower (stats for the day) [1], food machine (a day-long bonus) [1], training room, crafting studio, quest screen (90,000), social screen (50,000), cleaner robot (25,000) [1], pet door.
- **Here:** the spare door in each Safe Room opens it. You choose walls, floor and furniture. *Price: 400 gold, about 20 fights on Floor 3 (ours; the guild charter is 500).*
- **Files:** `content/spaces.js` (sizes, upgrades, furniture). It reuses the Safe Room builder.

### Shared party space  ·  Floor 3 or 4
- **Books:** joining rooms costs 5,000 a time [1]; at least one must be size 3 [1]. Two size-3 rooms make a size 4, three make a size 5 [1]. Everybody uses everything; leave and your upgrades go with you [2]. Only for one party [1].
- **Here:** three friends with a room each get the best one together. Alone, you can buy your way to 5 more slowly (ours).

### Guild hall  ·  Floor 6 in the books, open now here
- **Books:** an extra door in each member's own space leads to one common area [2]; private rooms stay private [2]; upgrades can be shared for a small fee, shared XP is bought apart [1].
- **Here:** guilds, vault, chest and upgrades exist ([GUILDS.md](GUILDS.md)). Missing: a hall you can **walk into**, showing what the guild bought.

### Pets  ·  Floor 2
- **Books:** a reward room behind a boss: several cages, one key, one choice [2]. The pet starts wild and must be won over with a biscuit [1]. Its own level: 1 → 13 on Floor 3, 15 and full grown on Floor 4, 33 on Floor 6, 40 by Floor 8 [1]. Learns a skill when grown (a stomp that shakes the ground) [1]. A carrier keeps it safe (15,000) [1]; it wears a collar, claws, a saddle [1]; it's healed by its own spell or potion [2]. Later: familiars, mercenaries, clockwork copies [1].
- **Here:** beat a Floor 2 boss, open the cage room, pick one of our own creatures. It walks beside you, lands a hit each turn, has levels, a mood and a bed in your space. Knocked out, it's back after a rest: *a pet never dies for good (ours; nobody wants to bury the dog)*.
- **Files:** `content/pets.js`. Models: our own. **Live**, see [PETS.md](PETS.md). Still to come: a bed (with your own space), a saddle and claws (with gear), and showing beside friends.

### Crafting tables  ·  bombs on Floor 1, tables from Floor 3 and 4
You need materials (from monsters), a table, and a safe place [2]. A table's level decides what it can make [1]. Levels come from coupons and gold [1].

| Table | Makes | Levels seen |
|---|---|---|
| Alchemy [2] | potions, mixes, potion balls | 1 → 3 on Floor 4, then one a floor, to 8 on Floor 9 [1] |
| Sapper's [2] | bombs, traps, bigger or smaller charges | 3 on Floor 4, 4 on Floor 5 |
| Engineering [2] | shaped parts, machines, vehicles | 2 |
| Metalworking [2] | stronger parts | 2 |
| Armorer's [2] | turns a shaped thing into something you can *wear*; resizes | 1 |
| Makeup [2] | faces and disguises: three saved | 3, then 4 |
| Repair bench, bolt-thrower's workshop, battery maker [1] | what they say | ? |
| Bomber's studio (Floor 6) [2] | designs bombs and tries them out first | 1 |
| Magic workshop, scroll paper [1] | practising spells, writing scrolls | ? |

- **Mishaps:** a bad mix makes you sick; two potions too soon do too [2].
- **Here, in this order:** Alchemy (snacks and potions from slime, spores, glands), Sapper's (dynamite, traps, jugs), Armorer's (raise gear a level, move an effect). Engineering joins with vehicles. Makeup changes your look for the day. Success is a small timing game with the ring you know from fights (ours).
- **Files:** `content/materials.js`, `content/recipes.js`, `content/tables.js`.

### Magic  ·  Floor 1
- **Books:** learned from tomes [2]; mana equals Intelligence [2]; a spell levels up with use, to 15, or 20 with the right class [2]; scrolls cast once for anybody [2]; one book club sends a spellbook every floor [1]; long cooldowns on strong ones: 5 hours, 30 hours [2].
- **Spells to take:** Magic Missile (in), Heal (in), Torch, Puddle Jumper (short teleport), Second Chance (the last thing you beat fights for you), Clockwork Triplicate (copies of your pet), Wisp Armor (against magic), Hole (through a wall), Minion Army, Heal Critter, Protective Shell, Confusing Fog, Wall of Fire, Laundry Day (off with its armor), Water Lily, Fear, Ping (shows who's friendly on the map).
- **Here:** spells come from Intelligence alone. Add tomes, spell levels, scrolls and a "one book a floor" club.
- **Files:** `content/spells.js` gets `levels`, `tome`; new `content/scrolls.js`.

### Skills  ·  Floor 1  ·  [SKILLS.md](SKILLS.md)
- **Books:** separate from stats, raised by doing [2]; start at 1 to 3 [1], stop at 15, or 20 with a class [2]; something special every five levels (tabletop game) [1]. Over a hundred. Useful here: Pugilism, Powerful Strike, Iron Punch, Smush, Dodge, Explosives Handling, Find Traps, Find Crawler, Pathfinder (stairs and Safe Rooms further away), Acute Ears (names dots on the map), Regeneration, Night Vision, Negotiation, Determine Value.
- **Here:** 16 of them, 9 with the books' names. Traps, night and spell levels come with their own pieces.
- **Files:** `content/skills.js`: what raises it, what each level gives, the gift at 5, 10, 15.

### Loot and gear  ·  every floor
- **Kinds of box in the books** [2]: Adventurer, Boss, Weapon, Apparel, Shoe, Survivor's, Brawler, Looter, Mechanic's, Goblin, Sapper's, Crowd Control, Lucky, Pet, Quest, Fan (the audience votes), Benefactor (from a sponsor), Pacifist (for *not* killing), Crafter's. Here: Adventurer, Boss, Patron, and Fan.
- **What the gear does there, and we don't yet:** reflect a share of damage · resist poison or cold · cancel knockback · one free shield every 30 hours · drain on hit · give a skill · grow stronger with your party · *a penalty with the gift*. Upgrade scrolls raise a thing you love; patches slot into a jacket; rings, toe rings, anklets, belts and tattoos are extra places to wear things.
- **Here:** more *kinds* of box with their own contents, effects on gear, an accessory slot, upgrade scrolls, then sets.
- **Files:** `content/loot-boxes.js`, `content/items.js`, new `content/effects.js`.

### Quests, towns, shops  ·  Floor 3
- **Books:** people with names give quests; some change the town; the reward is a Quest Box, silver to celestial [2]. Shops haggle: Charisma lowers prices [2]. At night monsters are worse [1]. Some Stairwells only appear after a quest [1].
- **Here:** settlements and a food counter exist. Add people, a quest list, a gear shop, and one **finale quest** a floor.
- **Files:** `content/quests.js`, `content/people.js`.

### Clubs  ·  Floor 3
- **Books:** the Desperado Club (bar, casino, market, hired guards at 300 gold, a pet room) and Club Vanquisher (temples, healers, blessings); usually one or the other [2]. Bigger floors of the club open on Floors 6 and 9 [2].
- **Here:** a door in some settlements. The casino plays with **chips you win, never with money** (ours).

### The show  ·  Floor 1, then 4 to 6
- **Here already:** viewers and [followers](FOLLOWERS.md).
- **Books:** views, followers, favorites, patrons [2]; interviews between floors [2]; three sponsor slots, one each on Floors 4, 5 and 6 [2]; a top ten with bounties from Floor 4 [2].
- **Here:** viewers, Patron and Fan Boxes, boards. Add sponsors you choose, each with a taste ("no killing", "only fists") and a box.

### Also in the books
| Thing | Floor | Here |
|---|---|---|
| Restrooms every quarter mile [1] | 1 | quick stops: a little stamina, a joke (small, fun) |
| Bedrooms, a good night's sleep bonus [2] | 1 | a rest bonus in your space |
| Traps, and disarming them [2] | 1 | with skills |
| Vehicles [2] | 1, then 5 | with Engineering. **Tap to walk only**: nobody rides on GPS |
| Tattoos and rings that need upkeep [1] | 3 | gear effects |
| Gods, shrines, being a worshipper [2] | 5 | Floor 5 |
| Bounties for hunting other crawlers [2] | 4 | not on players. Friendly duels instead |
| A clock on Safe Room time [2] | 6 | Floor 6: pays for time inside with kills |
| Deals to leave the dungeon [1] | 10 | an ending you can choose |

---

## The build order

Each piece goes live by itself, and old saves keep working. **Alone / together** and **GPS / tap** say how it plays.

| # | Piece | Needs | New files | Alone / together | GPS / tap |
|---|---|---|---|---|---|
| **1** (live) | **Boss maps**, and neighborhoods with their own monsters | | `content/maps.js` | same / each fighter gets a copy | same map; "Point me there" works for both |
| **2** (live) | **Skills that grow by doing** | | `content/skills.js` | same / same | real steps teach six times as much as tapping |
| **3** | **More loot**: kinds of box, unique gear with enchantments *and silly drawbacks you can see*, accessories, upgrade scrolls. **Gear, enchantments, drawbacks and the two new places to wear things are live** ([MAGIC-GEAR.md](MAGIC-GEAR.md)); kinds of box and upgrade scrolls come next | | `content/effects.js` | same / trade what you don't use | same |
| **4** (live) | **Pets**: Floor 2's cage room, bond, levels, carrier | 3 | `content/pets.js` | company when alone / pets show beside friends | walking for real raises the bond faster |
| **5** | **Personal space**, sizes 1 to 3, furniture, bed, shower | Floor 3 | `content/spaces.js` | yours / friends may visit | through any Safe Room |
| **6** | **Crafting 1**: materials, Alchemy, Sapper's | 5 | `content/materials.js`, `recipes.js`, `tables.js` | same / share materials | same |
| **7** | **Magic**: tomes, spell levels, scrolls, ten more spells | 2 | `content/scrolls.js` | same / heal each other in shared fights | same |
| **8** | **Party space**: join rooms, sizes 4 and 5 | 5, party | in `spaces.js` | buy it yourself, slower / join three | through any Safe Room |
| **9** | **Quests, people, a gear shop**, Floor 3's finale | Floor 3 | `content/quests.js`, `people.js` | same / shared quests | never sends you across a road for a timer |
| **10** | **Guild hall to walk into** | 8, guild | in `spaces.js` | / shows what you all bought | through any Safe Room |
| **11** | **Crafting 2**: Armorer's, Makeup, table levels | 3, 6 | | same | same |
| **12** | **Clubs**: bar, chip games, market, hired help | 9 | `content/clubs.js` | hired help fills an empty party / go together | through settlements |
| **13** | **Floor 4**, sponsors, top ten; raise the highest level | 9 | a floor file | | |
| **14** | Vehicles and Engineering, then Floor 5 | 11, 13 | | ride together | tap to walk only |
| **15** | Subclasses, tier 2 rooms, Safe Room clock: Floor 6 | 13 | | | |

**Why this order.** Skills and loot come first because they make every fight already in the game better, and need no new
place. Pets wait for loot, so there's something to dress them in. Crafting waits for the space the tables stand in. The guild
hall is last of the three rooms because it's the same room with more doors.

**Rules every piece keeps:** a data file and a guide · no real money · never a reason to run near traffic or go into a
building · nothing shows another player beyond what they chose · works offline and alone.

### Jaden's to decide (the first is what happens if nobody does)
1. **What a map covers:** the place where the boss fell, as in the books · or a circle that walks with you. `follows` in `content/maps.js`.
2. **Pets:** knocked out until you rest · or lost for good, as the books would have it.
3. **After boss maps:** skills · or straight to pets or the personal space, which don't truly need them.

---

## Sources
dccdatabase.com (map, boss, first and third floor, personal space, the leads' shared home, guilds, crawler, clubs, the pet) ·
dungeoncrawlercarlwiki.com (minimap, boss mechanics, first and second floor, mechanics, loot boxes, items, workbench, Safe Room rules,
clubs, books and floors) · dungeon-crawler-carl.wiki (city map, gear, skills, spells, consumables) · chapter-summaries.com (books 1 to 5;
the last chapters of 1, 3, 4 and 5 weren't read) · crawlerscookbook.com (glossary, progression) · manatoastmedia.com (neighborhood map) · booksofbrilliance.com (floors) ·
gamingtrend.com (a review of the tabletop game). The fandom.com wiki couldn't be read.
**Thin spots:** Floor 4's length, levels from Floor 8 on, most prices, and pet rules in general.
