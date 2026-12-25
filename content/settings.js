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
  camera: { zoom: 24, zoomMin: 11, zoomMax: 62, tilt: .74, tiltMin: .3, tiltMax: 1.35, ease: 9 },

  graphics: { maxPixelRatio: 2, shadows: true, autoLower: true },   // autoLower: a slow phone drops sharpness first, then shadows

  /* ---------- the hero ---------- */
  hero: {
    health: [60, 11],           // at level 1, and more per level
    power: [9, 2],
    xpForLevel: (level) => Math.round(34 * level ** 1.45),   // XP to get from this level to the next
    maxLevel: 40,
    restPerMinute: .06,         // share of your health that comes back each minute while walking around
    afterDefeat: .5,            // health you wake up with
    bareHands: { power: 0 },
  },

  /* ---------- fights ---------- */
  fights: {
    perfect: .12, good: .3,     // how close to the ring's mark a tap must be (share of the ring)
    hit: { perfect: 1.5, good: 1.12, miss: .75 },   // damage by timing
    dodge: { perfect: 0, good: .45, miss: 1 },      // damage taken by timing
    armourWorth: .55,           // each point of armour takes this much off a hit
    wildness: .1,               // hits vary by this share
    boxChance: .2,              // how often an ordinary monster drops an Adventurer Box
    xpPerLevelGap: .22,         // stronger monsters give this much more XP per level above you
  },

  timing: { bannerSeconds: 5.2, lineSeconds: 4.6, quietSeconds: 14 },   // how long a banner and a remark stay, and the least time between idle remarks
};
