/* =====================================================================
   LOOT BOXES                                  guide: docs/ADD-LOOT.md
   Every box is earned by playing. Nothing can be bought. How the books do
   it, and the odds here with the reasons: docs/LOOT-ODDS.md

   tiers: the six rarities, in order. `power` multiplies a weapon's or
     armour's number, `colours` paint the box and the metal on the gear.
   dropped: the boxes ordinary monsters drop, floor by floor: this share is
     Silver, this share Gold, the rest Bronze. A floor without a line uses the
     last one before it. HOW OFTEN they drop one is fights.boxChance in
     content/settings.js; later days on a floor add a little (content/days.js).
   byRank: the Boss Box for each rank of boss, as in the books. The checker
     says so when a boss in content/monsters.js has another one.
   boxes: `from` is a list of chances (bigger = more often): weapon, armour,
     snack. `better` is the chance one item comes out a tier higher.
     `luckyAfter`: at the latest every so many boxes of this kind, one item
     is certain to be a tier higher.
   Which boxes the achievements give: content/achievements.js · Crowd Requests:
   days.js · viewers: viewers.js · Fan Boxes: fan-box.js.
   The checker (node tools/check.mjs) opens each box 10,000 times and prints
   what comes out. How many of each somebody gets:
   node tools/balance_days.mjs 20 boxes
   ===================================================================== */
export default {
  tiers: {
    bronze:    { name: 'Bronze',    power: 1,    colour: '#e0935a', colours: { body: '#7a4a2e', trim: '#d08a4a', glow: '#ffb070', metal: '#d08a4a' } },
    silver:    { name: 'Silver',    power: 1.3,  colour: '#c9d6e8', colours: { body: '#4b5878', trim: '#c4d0e0', glow: '#cfe6ff', metal: '#c4d0e0' } },
    gold:      { name: 'Gold',      power: 1.7,  colour: '#ffcb3d', colours: { body: '#6e2f3c', trim: '#ffc42e', glow: '#ffe27a', metal: '#ffc42e' } },
    platinum:  { name: 'Platinum',  power: 2.2,  colour: '#8ff0e0', colours: { body: '#1f5a66', trim: '#b8f4ea', glow: '#8ff0e0', metal: '#b8f4ea' } },
    legendary: { name: 'Legendary', power: 2.9,  colour: '#ff8a3d', colours: { body: '#3a1a4a', trim: '#ff7a2e', glow: '#ffa04a', metal: '#ff7a2e' } },
    celestial: { name: 'Celestial', power: 3.8,  colour: '#d9a6ff', colours: { body: '#f4ecff', trim: '#b06aff', glow: '#e6c8ff', metal: '#c890ff' } },
  },
  dropped: {
    1: { silver: .04, gold: 0 },
    2: { silver: .08, gold: 0 },
    3: { silver: .15, gold: .01 },
  },
  byRank: { neighbourhood: 'bronze', borough: 'silver', city: 'gold', province: 'platinum', country: 'legendary', floor: 'celestial' },
  boxes: {
    adventurer: {
      name: 'Adventurer Box', about: 'For services to not dying, or to dying well.', luckyAfter: 12,
      tiers: {
        bronze: { items: 2, from: { weapon: 4, armour: 5, snack: 6 }, better: .03 },   // plain gear, potions and biscuits
        silver: { items: 2, from: { weapon: 5, armour: 5, snack: 4 }, better: .05 },
        gold:   { items: 3, from: { weapon: 5, armour: 6, snack: 1 }, better: .06 },
      },
    },
    survivor: {                         // from Crowd Requests: the reward for staying on a floor (content/days.js)
      name: 'Survivor’s Box', about: 'For still being here. Somebody had a bet on it.', luckyAfter: 8,
      tiers: {
        bronze: { items: 2, from: { weapon: 4, armour: 5, snack: 3 }, better: .05 },
        silver: { items: 2, from: { weapon: 5, armour: 6, snack: 2 }, better: .08 },
        gold:   { items: 3, from: { weapon: 5, armour: 6, snack: 1 }, better: .1 },
      },
    },
    boss: {
      name: 'Boss Box', about: 'Still warm.', luckyAfter: 6,
      tiers: {
        bronze: { items: 2, from: { weapon: 5, armour: 6, snack: 1 }, better: .12 },
        silver: { items: 3, from: { weapon: 5, armour: 6, snack: 2 }, better: .12 },
        gold:   { items: 3, from: { weapon: 5, armour: 5, snack: 1 }, better: .1 },
        platinum:  { items: 3, from: { weapon: 5, armour: 6, snack: 1 }, better: .08 },   // from here on nobody here is that big yet
        legendary: { items: 4, from: { weapon: 5, armour: 6, snack: 1 }, better: .05 },
        celestial: { items: 4, from: { weapon: 1, armour: 1 }, better: 0 },
      },
    },
    patron: {
      name: 'Patron Box', about: 'A care package from somebody rich, far away and bored.', luckyAfter: 6,
      tiers: {
        bronze: { items: 2, from: { weapon: 3, armour: 3, snack: 6 }, better: .06 },
        silver: { items: 3, from: { weapon: 4, armour: 5, snack: 4 }, better: .08 },
        gold:   { items: 3, from: { weapon: 5, armour: 5, snack: 2 }, better: .1 },
      },
    },
    fan: {                              // earned in content/fan-box.js. Your friends vote on what's in it, so this list is only for one that comes without a vote
      name: 'Fan Box', about: 'Your friends voted. You can’t blame us.', luckyAfter: 99,
      tiers: {
        bronze:    { items: 1, from: { weapon: 1, armour: 1 }, better: 0 },
        silver:    { items: 1, from: { weapon: 1, armour: 1 }, better: 0 },
        gold:      { items: 1, from: { weapon: 1, armour: 1 }, better: 0 },
        platinum:  { items: 1, from: { weapon: 1, armour: 1 }, better: 0 },
        legendary: { items: 1, from: { weapon: 1, armour: 1 }, better: 0 },
      },
    },
  },
};
