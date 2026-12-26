/* =====================================================================
   THE BAG                                         guide: docs/BAG.md
   It has no limit: it takes everything and keeps it for ever.

   tabs    in order. `show` picks what's in it:
             'gear' everything · 'new' · 'loved' favorites · 'junk'
             a slot (weapon, head, body, back, hands, legs, extra) · 'snacks'
           hideEmpty: the tab only appears when there's something in it
           sort: how this tab is sorted until the player picks something else
   sorts   the sort menu, in order. `by` is what it goes by:
             worth (power or armor) · upgrade (how much better than worn) ·
             newest · tier · level · damage · armor · value (gold) · type · name ·
             magic (how many effects) ·
             stat:strength and so on, for any stat in content/stats.js
           words: what the button says, one way round and the other.
           Things that don't have it (a hat has no damage) always come last, and
           an order that fits nothing in the open tab isn't offered
   filters switches in the filter menu, above the tiers. `test`: better (than what
           you wear) · level (at most `within` levels below yours, or above) · stats ·
           magic · unique · nocatch (no drawback)
   quick   how many quick slots there are. They come first in a fight's Magic and Bag lists
   page    how many things are drawn at once, before "Show more"
   sell    gold for gear, in a Safe Room: its power or armor × share × the
           number of its tier
   ===================================================================== */
export default {
  tabs: [
    { id: 'all', name: 'All', show: 'gear' },
    { id: 'new', name: 'New', show: 'new', sort: 'new', hideEmpty: true },
    { id: 'weapon', name: 'Weapons', show: 'weapon' },
    { id: 'head', name: 'Head', show: 'head' },
    { id: 'body', name: 'Body', show: 'body' },
    { id: 'back', name: 'Back', show: 'back' },
    { id: 'hands', name: 'Hands', show: 'hands' },
    { id: 'legs', name: 'Legs', show: 'legs' },
    { id: 'extra', name: 'Extras', show: 'extra' },
    { id: 'snacks', name: 'Snacks', show: 'snacks' },
    { id: 'odd', name: 'Odd things', show: 'odd', hideEmpty: true },
    { id: 'loved', name: 'Favorites', show: 'loved', hideEmpty: true },
    { id: 'junk', name: 'Worthless garbage', show: 'junk', hideEmpty: true },
  ],
  sorts: [
    { id: 'best', name: 'Best', by: 'worth', words: ['Best first', 'Weakest first'] },
    { id: 'upgrade', name: 'Upgrade', by: 'upgrade', words: ['Biggest upgrade', 'Smallest upgrade'] },
    { id: 'new', name: 'Newest', by: 'newest', words: ['Newest first', 'Oldest first'] },
    { id: 'tier', name: 'Rarity', by: 'tier', words: ['Rarest first', 'Commonest first'] },
    { id: 'level', name: 'Level', by: 'level', words: ['Highest level', 'Lowest level'] },
    { id: 'magic', name: 'Magic', by: 'magic', words: ['Most magic', 'Least magic'] },
    { id: 'type', name: 'Type', by: 'type', words: ['By type', 'By type, reversed'] },
    { id: 'name', name: 'Name', by: 'name', words: ['A to Z', 'Z to A'] },
    { id: 'value', name: 'Sell value', by: 'value', words: ['Worth the most', 'Worth the least'] },
    { id: 'damage', name: 'Damage', by: 'damage', words: ['Most damage', 'Least damage'] },
    { id: 'armor', name: 'Armor', by: 'armor', words: ['Most armor', 'Least armor'] },
    { id: 'strength', name: 'Strength', by: 'stat:strength', words: ['Most Strength', 'Least Strength'] },
    { id: 'constitution', name: 'Constitution', by: 'stat:constitution', words: ['Most Constitution', 'Least Constitution'] },
    { id: 'dexterity', name: 'Dexterity', by: 'stat:dexterity', words: ['Most Dexterity', 'Least Dexterity'] },
    { id: 'intelligence', name: 'Intelligence', by: 'stat:intelligence', words: ['Most Intelligence', 'Least Intelligence'] },
    { id: 'charisma', name: 'Charisma', by: 'stat:charisma', words: ['Most Charisma', 'Least Charisma'] },
  ],
  filters: [
    { id: 'better', name: 'Better than worn', test: 'better' },
    { id: 'level', name: 'Near my level', test: 'level', within: 2 },
    { id: 'stats', name: 'Gives stats', test: 'stats' },
    { id: 'magic', name: 'Magic', test: 'magic' },
    { id: 'unique', name: 'One of a kind', test: 'unique' },
    { id: 'nocatch', name: 'No catch', test: 'nocatch' },
  ],
  quick: 5,
  page: 60,
  sell: { share: .6, tiers: { bronze: 1, silver: 1.5, gold: 2.5, platinum: 4, legendary: 7, celestial: 12 } },
};
