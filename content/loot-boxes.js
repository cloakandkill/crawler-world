/* =====================================================================
   LOOT BOXES                                  guide: docs/ADD-LOOT.md
   Every box is earned by playing. Nothing can be bought.

   tiers: the six rarities, in order. `power` multiplies a weapon's or
     armour's number, `colours` paint the box and the metal on the gear.
   boxes: `from` is a list of chances (bigger = more often): weapon, armour,
     snack. `better` is the chance one item comes out a tier higher.
     `luckyAfter`: at the latest every so many boxes of this kind, one item
     is certain to be a tier higher.
   The checker (node tools/check.mjs) opens each box 10,000 times and prints
   what comes out.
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
  boxes: {
    adventurer: {
      name: 'Adventurer Box', about: 'For services to not dying, or to dying well.', luckyAfter: 8,
      tiers: {
        bronze: { items: 2, from: { weapon: 4, armour: 4, snack: 5 }, better: .08 },
        silver: { items: 2, from: { weapon: 5, armour: 5, snack: 3 }, better: .1 },
        gold:   { items: 3, from: { weapon: 5, armour: 5, snack: 2 }, better: .12 },
      },
    },
    survivor: {                         // from Crowd Requests: the reward for staying on a floor (content/days.js)
      name: 'Survivor’s Box', about: 'For still being here. Somebody had a bet on it.', luckyAfter: 5,
      tiers: {
        bronze: { items: 2, from: { weapon: 4, armour: 5, snack: 3 }, better: .15 },
        silver: { items: 2, from: { weapon: 5, armour: 6, snack: 1 }, better: .15 },
        gold:   { items: 3, from: { weapon: 5, armour: 6, snack: 1 }, better: .15 },
      },
    },
    boss: {
      name: 'Boss Box', about: 'Still warm.', luckyAfter: 5,
      tiers: {
        bronze: { items: 3, from: { weapon: 5, armour: 5, snack: 2 }, better: .4 },
        silver: { items: 3, from: { weapon: 5, armour: 5, snack: 2 }, better: .35 },
        gold:   { items: 3, from: { weapon: 5, armour: 5, snack: 1 }, better: .25 },
      },
    },
    patron: {
      name: 'Patron Box', about: 'A care package from somebody rich, far away and bored.', luckyAfter: 6,
      tiers: {
        bronze: { items: 2, from: { weapon: 3, armour: 3, snack: 6 }, better: .12 },
        silver: { items: 3, from: { weapon: 4, armour: 5, snack: 4 }, better: .15 },
        gold:   { items: 3, from: { weapon: 5, armour: 5, snack: 2 }, better: .2 },
      },
    },
  },
};
