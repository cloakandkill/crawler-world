# Loot Boxes: how the books do it, and our odds

Bronze is what you get. Silver is a good day. Gold is a story you tell. How to add an item or a box: [ADD-LOOT.md](ADD-LOOT.md).

## Change the odds
| I want to… | Do |
|---|---|
| more or fewer Silver boxes from ordinary monsters | `dropped` in `content/loot-boxes.js`, a line for each floor |
| monsters to drop boxes more often | `fights.boxChance` in `content/settings.js` |
| better boxes late on a floor | `boxLift` in `content/days.js`, one number for all of it |
| change what a boss gives | `box` in `content/monsters.js`. `byRank` in `content/loot-boxes.js` says what fits its rank, and the checker compares |
| change what an achievement gives | `box: ['adventurer', 'bronze']`, or `reward: 'Your reward is…'` for nothing at all, in `content/achievements.js` |
| change what's inside a box | `from` and `better` of that box in `content/loot-boxes.js` |
| make an item rarer | `tier: 'gold'` on the item in `content/items.js`. It then never comes out below Gold |
| change potions and snacks by tier | `chance` on the snack in `content/items.js` |
| Fan Boxes: how often, which tier, how often you choose | `earn`, `tiers` and `youPick` in `content/fan-box.js` |

Then: `node tools/check.mjs` (opens every box 10,000 times) and `node tools/balance_days.mjs 20 boxes` (plays 20 days and counts the boxes).
Boxes and gear people already have never change.

## The odds now
| Where from | Bronze | Silver | Gold |
|---|---|---|---|
| Ordinary monsters, Floor 1 | 96% | 4% | none |
| Floor 2 | 92% | 8% | none |
| Floor 3 | 84% | 15% | 1% |
| On a floor's last day, on top | | about 1 box in 16 comes a tier better | |
| Bosses | neighborhood | borough | city |
| Viewers, once each on every floor | 1,000 and 5,000 | 15,000 | 50,000 |
| Fan Boxes | 60% | 30% | 9%, and 1% Platinum |
| Choosing your own thing from a Fan Box | never | 3% of them | 12%, and half the Platinum ones: about 1 Fan Box in 40 |

**What somebody ends up with**, from 30 simulated plays of each (December 25, 2026):

| | Before | Now |
|---|---|---|
| Floor 1, 10 minutes a day, all seven days | 57 boxes: 28 Bronze, 16 Silver, 12 Gold | 49 boxes: 38 Bronze, 10 Silver, 1 Gold |
| Floor 1, 10 minutes a day, leaves early | 25 boxes: 15 Bronze, 6 Silver, 4 Gold | 21 boxes: 19 Bronze, 2 Silver |
| Floor 1, 2 hours a day, all seven days | 93 boxes: 53 Bronze, 25 Silver, 15 Gold | 89 boxes: 70 Bronze, 17 Silver, 2 Gold |
| Floor 2, 10 minutes a day, all eight days | 38 boxes: 23 Bronze, 9 Silver, 6 Gold | 36 boxes: 29 Bronze, 7 Silver |
| Floor 3, the days after that | 13 boxes: 9 Bronze, 3 Silver, 1 Gold | 11 boxes: 10 Bronze, 1 or 2 Silver |

Weaker gear made late days too hard, so ordinary monsters' extra strength on later days (`hits`, `holds` in `content/days.js`) went down by about a third.

## Which items are which tier
| Tier | What belongs there | Items |
|---|---|---|
| **Bronze** | plain things, potions, biscuits | Kerbstone Maul, Railing Spear, Bin-Lid Discus, Goblin Club, Toad Cudgel, Fire Poker, Chain-Wrapped Knuckles, Slingshot, Wet Floor Broadsword, Trolley Wheel Flail · Traffic Cone Helm, Stop Sign Breastplate, Duvet Cape, Battle Oven Mitts, Colander Helm, Occupied Hat, Duct Tape Vest, Bin Bag Cape, Fingerless Gloves |
| **Silver** | handy, explosive, or a little bit magic | Goblin Dynamite, Jug O’ Boom, Parking Meter Mace, Selfie Stick of Reach, Hob-Lobber · Tuskling Knight’s Helm, Bad Llama Gilet, Satellite Dish of Warding, Washing-Up Gloves of Might |
| **Gold** | the books' enchanted pieces, and ours that match | Shuriken of Bloodlust, War Gauntlet, Xistera · Lampshade Crown, Trollskin Shirt of Pummeling, Nightgaunt Cloak of Stoutness |
| **Platinum** | what the books only gave in a Platinum box | Shade Gnoll Telescoping Baton, Shade Gnoll Crowd Control Shield |
| **Legendary, Celestial** | nothing yet | |

**Magic pieces** (docs/MAGIC-GEAR.md) sit beside this table. The named one of a kind ones are mostly Gold, a few lower or up to Legendary, and keep their own tier whatever box they're in, so how often they turn up is kept low: `uniques` in `content/rolls.js` (about 1 Bronze box in 250; a boss's own piece in about 1 of 7 of its boxes, for certain by the 7th). How often ordinary finds come with an enchantment is `tiers` there: 1 in 10 at Bronze, half at Gold. Leg pieces and extras without a `tier` are Bronze.

An item can come out of any box of its tier or higher, and is then that better tier. New gear: pick its row, write the `tier`.

## What the books say
**[2]** two or more sources · **[1]** one source. Spoilers for later books.
- **Six tiers**, in this order: Bronze, Silver, Gold, Platinum, Legendary, Celestial [2].
- **Where boxes come from:** achievements, bosses, quests, fans and sponsors [2]. Not from ordinary monsters.
- **Bosses:** neighborhood Bronze, borough Silver, city Gold, better ones above that [2].
- **Many early achievements give no box.** In one list of 35 from Floors 1 and 2, 17 give none, usually a joke instead; among them Loot!, Level-Up, Baby!, You Monster!, Borough Boss! and You Found Stairs! [1]
- **The heroes do well.** The same list has 6 Bronze, 4 Silver, 5 Gold, 2 Platinum and a Legendary box, because they're the stars and kept being first at things. Bronze Adventurer Boxes are called the standard box, one you open many of [1].
- **What's inside:** Bronze Adventurer: healing and mana potions, basic gear [1]. Bronze Weapon: a Toad Cudgel or a poker [1]. Silver Goblin: dynamite [1]. Gold Apparel: the Nightgaunt Cloak and the Trollskin Shirt [2]. Gold Brawler: the War Gauntlet [2]. Named enchanted gear is Gold or better in every case we found with a tier.
- **Celestial:** 2,145 ever, in all seasons; never more than 18 in one [2].
- **Not random:** the show picks what makes good television, a little to suit you [2].
- **Opening:** only in Safe Rooms, all at once, lowest tier first; can't be sold or given away [2].
- **Fan Boxes** first come on Floor 3. The audience votes on what's in it, and it stays sealed until the vote is over [1]. The ones named: Gold (a xistera, and a framed photo), Silver, Platinum (the Shade Gnoll shield and baton) and Legendary [1].
- **Choosing your own prize** happened once: the fans voted to give Carl a room with several prizes, and he had to take one [2].

## What the books don't settle, so we chose
- **No source gives a chance for any tier.** Every percentage here is ours. Jaden asked for Bronze, and rarely anything else. That's stricter than what the books' heroes get.
- Ordinary monsters dropping boxes, how often, and how that changes by floor. One source has Bronze and Silver as normal on Floors 1 and 2 and Gold on Floor 3; we stay lower.
- Where a book gives something better at the very start (a Silver box for being early, Gold for having no trousers), ours is Bronze.
- Tiers for our own items. The tiers of the Shuriken, the Jug O' Boom, the Hob-Lobber and the Tuskling Knight's Helm, which no source names.
- You can open boxes one at a time.
- Bronze Fan Boxes, friends instead of an audience, and 1 in 40 for choosing.

## Sources, read December 25, 2026
dccfansite.com (loot boxes, one page for each) · dungeon-crawler-carl.wiki (book 1 achievements, equipment, consumables) · dungeoncrawlercarlwiki.com (loot boxes, reward rooms) ·
dccdatabase.com (loot boxes) · dungeoncrawlercarl.nl (achievements and loot boxes) · simulacra.ink (celestial box) · cinemablend.com (the fan vote) · tvtropes.org (recap) · abookloversdigest.com (quick reference) ·
reactormag.com (the publisher's excerpt). Not from the books, only looked at: crawlgm.com, a fan's own tables for the tabletop game. Fandom, wikioasis and a review of the tabletop game wouldn't load, and we haven't seen the tabletop game's own rulebook.
