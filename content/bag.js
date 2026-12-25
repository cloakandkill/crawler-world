/* =====================================================================
   THE BAG                                         guide: docs/BAG.md
   It has no limit: it takes everything and keeps it for ever.

   tabs    in order. `show` picks what's in it:
             'gear' everything · 'new' · 'loved' favorites · 'junk'
             a slot (weapon, head, body, back, hands) · 'snacks'
           hideEmpty: the tab only appears when there's something in it
   sorts   the ways to sort, in the order the button goes through them
   quick   how many quick slots there are in a fight
   page    how many things are drawn at once, before "Show more"
   sell    gold for gear, in a Safe Room: its power or armor × share × the
           number of its tier (only with online play on: that is where gold is spent)
   ===================================================================== */
export default {
  tabs: [
    { id: 'all', name: 'All', show: 'gear' },
    { id: 'new', name: 'New', show: 'new', hideEmpty: true },
    { id: 'weapon', name: 'Weapons', show: 'weapon' },
    { id: 'head', name: 'Head', show: 'head' },
    { id: 'body', name: 'Body', show: 'body' },
    { id: 'back', name: 'Back', show: 'back' },
    { id: 'hands', name: 'Hands', show: 'hands' },
    { id: 'snacks', name: 'Snacks', show: 'snacks' },
    { id: 'loved', name: 'Favorites', show: 'loved', hideEmpty: true },
    { id: 'junk', name: 'Worthless garbage', show: 'junk', hideEmpty: true },
  ],
  sorts: [['best', 'Best first'], ['new', 'Newest first'], ['tier', 'Rarest first'], ['level', 'Highest level'], ['name', 'A to Z']],
  quick: 5,
  page: 60,
  sell: { share: .6, tiers: { bronze: 1, silver: 1.5, gold: 2.5, platinum: 4, legendary: 7, celestial: 12 } },
};
