/* =====================================================================
   BOSS MAPS                                   guide: docs/BOSS-MAPS.md
   Beat a boss and it drops a map. The bigger the boss, the more ground the
   map covers. Without one your map is fog, except where you have walked.
   From the Dungeon Crawler Carl books: what each map shows, and the size of
   the smallest. The books give no size for the other two, so those are ours.

   maps     one for each `tier` of boss in content/monsters.js
     name     what it's called · ink  its colour, from content/theme.js
     miles    how far across the square is. The boss stood in the middle
     shows    any of:
                'streets'   the corridors, with nothing hidden
                'places'    Stairwells, Safe Rooms and settlements
                'monsters'  monsters that are out right now, as red dots
                'bosses'    this square's bosses, and which are beaten
                'lives'     which monsters live in each neighborhood, and
                            their levels. Not the corridors
                'stars'     every boss, with its name and level
     about    one line for the Map screen
     found    what the Showrunner says when it drops
   A map for a tier that has none yet: copy one and rename it, e.g.
     province: { name: 'Province Almanac', ink: 'platinum', miles: 30, shows: ['lives', 'stars'], ... }
   ===================================================================== */
export default {
  maps: {
    neighbourhood: {
      name: 'Neighborhood Map', ink: 'bronze', miles: 1, shows: ['streets', 'places', 'monsters', 'bosses'],
      about: 'Every street, door and boss for a few neighborhoods around.',
      found: 'It had a map on it. All this time it knew where it was. It just chose here.',
    },
    borough: {
      name: 'Borough Field Guide', ink: 'silver', miles: 3, shows: ['lives'],
      about: 'Who lives in each neighborhood, and how strong they get.',
      found: 'A guide to the local wildlife! Written by the wildlife. Some of the reviews are glowing. Some are just stains.',
    },
    city: {
      name: 'Map of the Stars', ink: 'gold', miles: 10, shows: ['stars'],
      about: 'Every boss for miles, with names and levels.',
      found: 'Homes of the rich and famous. Mostly the infamous. Please don’t ring the bells.',
    },
  },
  noMap: ['village_guard'],       // marked as bosses so they look the part, but they aren't one: no map
  again: 'You already had that map. Now you have a spare.',   // when a boss falls close to where you got the same map before

  follows: false,                 // false = a map covers the place where the boss fell, as in the books · true = it covers the ground around you, wherever you go
  closeShare: .2,                 // a second map this close to an old one (share of its size) replaces it
  mostOfEach: 40,                 // the oldest goes when you have more than this many of one kind on a floor

  /* the fog */
  fog: {
    seesMetres: 110,              // how far around you the map clears as you walk
    remember: true,               // keep what you've walked clear. It stays on this phone and is never sent anywhere
    mostSquares: 2500,            // forget the oldest bits after this many
  },

  /* neighborhoods: each square of the world is home to a few kinds of monster, so the Field Guide has something to say */
  lands: {
    everyMetres: 800,             // half a mile, so a Neighborhood Map covers about four
    kinds: 3,                     // how many kinds live in each: one weak, one middling, one strong
    times: 6,                     // how much more often you meet the locals than anybody else. 1 = no difference
    names: ['{m} Heights', 'Lower {m}', '{m} Bottoms', '{m} Cross', 'Upper {m}', '{m} Row', '{m} Rise', 'Old {m}', '{m} End', '{m} Market', 'New {m}', '{m} Green'],
  },

  /* the Map screen */
  screen: {
    startMetres: 700,             // how much street you see across when you open it
    closest: 250, furthest: 900000, // how far you can zoom, in metres across
    smallFrom: 2500,              // further out than this, neighborhood bosses and Stairwell guards are left off, or you'd see nothing else
    mostTiles: 6,                 // most pieces of street map loaded for one view. Keep it low: it's a free service
    arriveMetres: 40,             // "Point me there" is done when you're this close
  },
};
