/* =====================================================================
   DEVMODE                                         guide: docs/DEVMODE.md
   Hold the Viewer Count for a few seconds, type the word, and a menu for
   testing opens. This file is public like the rest of the game, so the
   word keeps nobody out who goes looking. It's a cheat code, not a lock.

   word         what to type. Capitals and spaces around it don't matter
   holdSeconds  how long to hold the Viewer Count
   tabs         the menu's tabs, in order: id, name, icon (js/ui/icons.js).
                The tools are in js/dev/tools
   places       somewhere to jump to: public places with different maps
   starts       ready-made situations. Each is a list of tools to press, top
                to bottom: [tool id, { its fields }, which button (0 = first)]
   speeds       for "Game speed" · moments  how many test saves can be kept
   ===================================================================== */
export default {
  word: 'carl',
  holdSeconds: 3,
  moments: 6,
  speeds: [.25, .5, 1, 2, 4, 8],

  tabs: [
    { id: 'saves', name: 'Saves', icon: 'lock' },
    { id: 'travel', name: 'Travel', icon: 'walk' },
    { id: 'hero', name: 'Hero', icon: 'heart' },
    { id: 'items', name: 'Give', icon: 'bag' },
    { id: 'spawn', name: 'Spawn', icon: 'eye' },
    { id: 'fight', name: 'Fight', icon: 'swords' },
    { id: 'world', name: 'World', icon: 'clock' },
    { id: 'replay', name: 'Replay', icon: 'star' },
    { id: 'online', name: 'Online', icon: 'twins' },
    { id: 'look', name: 'Check', icon: 'help' },
  ],

  places: [
    { id: 'new_york', name: 'New York: Washington Square', lat: 40.73085, lon: -73.99730 },
    { id: 'central_park', name: 'New York: Central Park (big park)', lat: 40.7712, lon: -73.9742 },
    { id: 'london', name: 'London: Covent Garden (tiny streets)', lat: 51.5117, lon: -0.1240 },
    { id: 'venice', name: 'Venice (water everywhere)', lat: 45.4380, lon: 12.3359 },
    { id: 'tokyo', name: 'Tokyo: Shibuya (very dense)', lat: 35.6595, lon: 139.7005 },
    { id: 'suburb', name: 'Levittown (a suburb)', lat: 40.7259, lon: -73.5143 },
    { id: 'country', name: 'Iowa (farm roads, hardly any streets)', lat: 42.0308, lon: -93.6319 },
    { id: 'north', name: 'Tromsø (far north)', lat: 69.6492, lon: 18.9553 },
    { id: 'south', name: 'Sydney (south of the equator)', lat: -33.8688, lon: 151.2093 },
    { id: 'sea', name: 'The open sea (no streets at all)', lat: 30, lon: -40 },
  ],

  /* these start from an empty save, so they're always the same */
  starts: [
    { name: 'Brand new player', about: 'From the title screen: hero, opening, everything.', from: 'new' },
    { name: 'Floor 1, just arrived', about: 'Level 1, never met Maude.', do: [['floor', { n: 1 }]] },
    { name: 'Floor 1, ready for the boss', about: 'Level 6, silver gear, lessons done.', do: [['lessons_done'], ['level', { n: 6 }], ['kit', { tier: 'silver' }], ['points_even'], ['floor', { n: 1 }]] },
    { name: 'Floor 2, just arrived', about: 'Level 9, silver gear, lessons done.', do: [['lessons_done'], ['level', { n: 9 }], ['kit', { tier: 'silver' }], ['points_even'], ['floor', { n: 2 }]] },
    { name: 'Floor 3, about to choose', about: 'Level 13, gold gear, lessons done, no species or class yet.', do: [['lessons_done'], ['level', { n: 13 }], ['kit', { tier: 'gold' }], ['points_even'], ['floor', { n: 3 }]] },
    { name: 'Floor 3, all set', about: 'Level 16, a species, a class, gold gear and 2,000 gold.', do: [['lessons_done'], ['level', { n: 16 }], ['kit', { tier: 'gold' }], ['points_even'], ['floor', { n: 3 }], ['species', { id: 'primal' }], ['class', { id: 'fighter' }], ['gold', { n: 2000 }]] },
    { name: 'Everything', about: 'Top level, one of every item, all food, a box of each kind.', do: [['lessons_done'], ['level', { n: 40 }], ['kit', { tier: 'celestial' }], ['points_even'], ['one_of_each', { tier: 'legendary' }], ['food', { id: '*', n: 5 }], ['every_box'], ['gold', { n: 99999 }], ['floor', { n: 3 }]] },
  ],

  /* online testing: what a test copy may do with real people. Everything not
     named here stays off (js/dev/guard.js), and so does every new online
     feature until somebody adds it here and there.
     Gifts, trades, guild money and boards are never on: they'd hand real
     friends things that were made up. */
  online: {
    mark: 'TEST ',                // in front of the name friends see
    share: { seen: true, friends: true, chat: true, party: true, duels: true },
  },

  report: { events: 30, errors: 12 },   // how much goes into "Copy a report"
};
