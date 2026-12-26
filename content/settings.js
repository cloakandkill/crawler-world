/* =====================================================================
   CRAWLER WORLD: GAME SETTINGS
   Numbers and switches for the whole game. Floors, monsters, items and
   lines have files of their own next to this one (docs/README.md).
   Change a value, reload the page, done.
   ===================================================================== */
export default {
  /* ---------- the three big choices ---------- */
  onTimeout: 'keepGear',        // a floor's timer runs out: 'keepGear' = the floor restarts, you keep everything · 'loseFloorGear' = you also lose what you found on that floor
  timer: 'personal',            // 'personal' = everyone has their own timer, counting only days they play · 'shared' = one calendar clock for everyone (sharedStart below)
  tapToWalk: 'everyone',        // 'everyone' · 'owner' = only a phone that once opened the game with ?owner=1 · 'nobody'

  sharedStart: '2027-01-01',    // only used with timer: 'shared': the day every floor's first round began

  /* ---------- walking ---------- */
  walk: {
    tapSpeed: 34,               // metres a second when you tap to walk (the map is big, so this is a brisk jog on screen)
    /* finding the way when you tap (js/map/way.js): straight there over any open ground, and round buildings, water and maze walls.
       `cost`: how much further you'd rather walk than cross this ground. 1 = as good as a street. `beside`: right along a building's
       wall, `passage`: a street under a building. `building`, `water` and `wall` are solid: they only count when somebody's shut in. Make `yard` 2 or more on a kind of floor and heroes there keep to its streets */
    way: {
      cost: { town: { yard: 1, beside: 2, passage: 1.2, building: 9, water: 30, wall: 60 }, maze: { yard: 1, beside: 2, passage: 1.2, building: 9, water: 30, wall: 60 } },
      cornerMetres: 7,          // corners are rounded this wide
      mostCells: 14000,         // near taps stop looking after this many bits of ground and follow the streets instead
    },
    speedUp: 150, slowDown: 120, // how fast you get going and stop, in metres a second per second
    stopMetres: { monster: 14, door: 9 },   // by tapping you walk up to a thing and stop this close
    turn: 13,                   // how quickly your hero turns to where they run (bigger = quicker)
    reachMetres: 40,            // how close you must be to touch a monster, a room or a stairwell. Generous on purpose: nobody should have to cross a road
    maxAccuracyMetres: 60,      // GPS readings vaguer than this are ignored for 20 s after a good one
    gps: { deadZone: .6, minMetres: 2, maxMetres: 10, follow: 2.2, walkSpeed: .6 },   // smoothing: wobbles smaller than the dead zone don't move you
    countStepMetres: [4, 60],   // a GPS step counts as walking when it's between these
  },

  /* ---------- staying safe on real streets. No floor can switch these off ---------- */
  safety: {
    pauseAboveKmh: 15,          // faster than this is a vehicle: the map pauses and nothing can be tapped
    resumeAfterSeconds: 6,      // slow again for this long before it starts up
    awareLine: 'Look up as you walk. Stay on paths and public places, and never step into a road for a rat.',
    awareEveryHours: 20,
  },

  /* no GPS at all, or location refused: the game starts here (Washington Square Park, New York) */
  defaultPlace: { lat: 40.73085, lon: -73.99730 },

  /* ---------- the street map ----------
     OpenStreetMap data from OpenFreeMap. Keep the credit: their licences ask for it. */
  map: {
    tilejson: 'https://tiles.openfreemap.org/planet',
    tiles: null,                // or a fixed "https://host/{z}/{x}/{y}.pbf"
    zoom: 14,
    credit: [['© OpenMapTiles', 'https://www.openmaptiles.org/'], ['© OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright'], ['OpenFreeMap', 'https://openfreemap.org']],
    loadMetres: 700,            // how far the map is drawn. 500 for slow phones
    detailMetres: 380,          // closer than this: trees, lamps, parked cars, maze walls
    rebaseMetres: 1500,
    keepDays: 7, keepTiles: 120,
  },

  /* ---------- the camera ---------- */
  /* fingers on the map. A tap walks, a drag turns the view, two fingers zoom */
  touch: {
    wobblePixels: 14,           // a finger that moves less than this is still a tap
    tapSeconds: .7,             // and it must lift again within this time
    fingerPixels: 34,           // a tap this close to a small monster means the monster. Bigger things count their own size
    labelPixels: 6,             // a tap this close beside a name tag still means the tag
    farMetres: 400,             // a tap on the sky or far away walks this far that way
  },

  camera: { follow: 7, zoom: 24, zoomMin: 11, zoomMax: 62, tilt: .74, tiltMin: .3, tiltMax: 1.35, ease: 9 },

  graphics: {
    maxPixelRatio: 2, shadows: true, autoLower: true,   // autoLower: a slow phone drops sharpness first, then shadows
    /* the flat view: only for devices that can't draw 3D. See it on any device with ?flat=1 */
    flat: {
      line: 'This device can’t draw 3D, so here’s the flat view',   // said once at the start
      sharpness: .75,           // 1 = every dot of the screen. Lower is quicker
      least: .3,                // a slow device drops sharpness by itself, never below this
      pictures: 12,             // pictures a second it aims for
      rest: .6,                 // time left for the rest of the game after each picture, as a share of the drawing time
      peek: 3.2,                // how wide a gap it leaves in walls between the camera and you (3D units)
    },
  },

  /* ---------- the hero ---------- */
  hero: {
    health: [60, 11],           // at level 1, and more per level
    power: [9, 2],
    xpForLevel: (level) => Math.round(38 * level ** 1.5),   // XP to get from this level to the next. How fast levels come by day: content/pace.js
    maxLevel: 40,
    restPerMinute: .06,         // share of your health that comes back each minute while walking around
    afterDefeat: .5,            // health you wake up with
    bareHands: { power: 0 },
  },

  /* ---------- the monsters on the street ----------
     The same for every player, near enough: each small square of the world has a monster or hasn't, and they change places by the clock.
     How many at once, and how near, is in each floor's file (`spawns`). Guide: docs/STAIRWELLS.md */
  crowd: {
    squareMetres: 74,           // smaller = more of them
    filled: .64,                // how many of the squares have somebody in them. 1 = all
    stayMinutes: 4,             // how long each one stays before the square gets its next
    slipAwayMetres: 55,         // one whose time is up leaves, but never this close to you, and never in the middle of a chase
    perSecond: 2,               // how many can turn up at once
  },

  /* ---------- fights ---------- */
  fights: {
    /* the rings you tap (guide: docs/TIMING.md). The rings are drawn exactly this thick, so what you see is what counts:
       Perfect = the moving ring lies mostly on the target. Good = it still touches it. OK = close, inside or outside. Further off = a miss.
       All in the units they're drawn in; the target's middle is 54 from the centre */
    rings: {
      target: 15, moving: 9,    // how thick the target and the moving ring are. A thicker target is easier, everywhere
      mostly: .6,               // the share of the moving ring that must lie on the target for a Perfect
      near: 12,                 // OK: a gap of up to this much between the two
      travel: 100,              // how far your own ring comes in. Its time is `ring` in content/items.js and spells.js: shorter is harder
      dodge: { speed: 120, most: 110, late: .16 },   // theirs comes in this fast (units a second), from at most this far; after the moment there are only `late` seconds
      early: { wins: 3, wider: 1.4 },                // your own hits, until you have won this many fights
      pretend: .13,             // for the tests only: how many seconds an ordinary player is out
    },
    hit: { perfect: 1.5, good: 1.12, ok: .85, miss: 0 },   // damage by timing
    /* dodging. Every strike of an attack gets its own ring; how exact you must be is `rings` above. A monster (`dodge` in
       content/monsters.js) and a floor (`fights` in its file) can multiply speed and window (a thinner target), and set how often they fake */
    dodge: {
      takes: { perfect: 0, good: .6, ok: .85, miss: 1 },   // share of the damage you still take
      gap: .56,                                 // from one strike to the next in the same attack
      fasterPerLevel: .025, fastest: .68,       // each monster level swings this much faster, down to this share of the time
      fake: { fromLevel: 4, chance: .1, perLevel: .03, most: .4, hold: [.22, .5] },   // the ring stops, backs off, then comes. Never on the first swing of a fight
      gentle: { wins: 3, slower: 1.2, wider: 1.5 },   // until you have won this many fights
    },
    tapDelay: .04,              // a phone shows and feels things this much late; taps are judged as if they weren't
    /* what your armour does. It stops a SHARE of every hit, never a fixed amount, so many small hits and half-dodged ones still count.
       The share: worth x armour / (worth x armour + the monster's power). With 1, armour as high as the monster's power stops half.
       Lower `worth` = monsters hurt more. `most`: the biggest share anybody's armour can stop. The checker prints what hits come to */
    armour: { worth: 1, most: .75 },
    monsterArmour: .4,          // each point of a monster's armour takes this much off your hit
    wildness: .1,               // hits vary by this share
    boxChance: .08,             // how often an ordinary monster drops an Adventurer Box. How many of those are Silver or Gold: `dropped` in content/loot-boxes.js
    xpPerLevelGap: .22,         // stronger monsters give this much more XP per level above you
    outgrown: { from: 1, each: .25, least: .02 },   // more than `from` levels under you: XP, box chance and viewers shrink by `each` per level, down to `least`
  },

  /* ---------- species and classes (content/species.js, classes.js) ---------- */
  classes: {
    fromFloor: 3,               // chosen here
    changeMindOn: [3],          // on these floors you can go back to the guide and choose again
    offers: 3,                  // how many are suggested; the rest are behind “All of them”
    likedWeapon: 1.1,           // damage with a kind of weapon the class likes
  },

  timing: { bannerSeconds: 5.2, lineSeconds: 4.6, quietSeconds: 14 },   // how long a banner and a remark stay, and the least time between idle remarks
};
