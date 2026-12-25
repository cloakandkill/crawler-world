/* =====================================================================
   BEING NOTICED, SNEAKING AND GETTING AWAY    guide: docs/TEMPERS.md
   The numbers behind the chases. What each monster is like is in
   content/tempers.js. After a change run:  node tools/walk_test.mjs
   It plays ten-minute walks and counts how often you're chased.
   ===================================================================== */
export default {
  /* ---------- how often ---------- */
  chases: {
    from: { wins: 3 },          // nobody comes after you until you've won this many fights
    most: 2, pack: 3,           // how many at once · with a pack
    betweenSeconds: 85,         // the least time from the end of one chase to the next
    restSeconds: { fight: 30, defeat: 60, room: 14, floor: 25, load: 15, tooFast: 30 },   // peace after each of these
    leaveAlone: 35,             // a monster that lost you ignores you for this long
    getsGoing: 2.5,             // seconds until it's at full speed: your head start
    catchMetres: 7,             // this close and you're caught
    losesAt: 125,               // further than this and it gives up
    backSpeed: .25,             // the walk home
    searchSeconds: 4,
  },

  /* ---------- level: who is scared of whom ---------- */
  levels: {
    scaredBelow: 4,             // this many levels under you: it runs from you (unless `brave`)
    deadlyAbove: 8,             // this many over you: a skull on its label, seen from far away
    deadlyMetres: 300,
  },

  /* ---------- sneaking. Every number multiplies: .5 = half as easy to notice ---------- */
  sneak: {
    pace: .45,                  // tap to walk: how fast you go
    seen: .45, heard: .2,       // how far off they see and hear you
    slower: 2.2,                // and they take this much longer to be sure
    stamina: 2,                 // extra stamina for 100 m of sneaking by tapping (real walking is always free)
    still: { after: 2, seen: .75 },   // standing still helps too, sneaking or not
    idle: { after: 25, seen: .4 },    // nobody bothers a phone somebody put down
  },
  looks: { deep_maze: .85, over_city: .95 },     // dark floors hide you: a look's name from content/looks.js
  gear: {                       // worn items that help or give you away: ids from content/items.js
    nightgaunt_cloak: { seen: .8, heard: .9 }, bin_bag_cape: { seen: .92, heard: 1.15 }, trollskin_shirt: { seen: .95 },
    lampshade_crown: { seen: 1.2 }, knight_helm: { heard: 1.2 }, colander_helm: { heard: 1.05 },
  },
  people: {                     // a class or species, once they can be chosen (Floor 3)
    rogue: { seen: .75, heard: .7 }, sasquatch: { seen: .7 }, cat: { heard: .5 }, lamplighter: { seen: 1.3 }, bard: { heard: 1.3 },
  },
  dexterity: { quieter: .012, faster: .008, most: .35 },   // each point above 4: harder to notice, and quicker on your feet

  /* ---------- catching one unaware ---------- */
  ambush: {
    withinMetres: 18,           // tap to walk: sneak this close. With GPS you strike from the usual distance, after
    standStill: 2,              // standing still this many seconds
    hurts: 1.5, freeTurn: true, // your first hit does this much more, and it misses its first turn
    boss: { hurts: 1.25, freeTurn: false },
  },

  /* ---------- running ---------- */
  run: {
    faster: 1.16,               // tap to walk: your pace while something is after you (not when you're out of stamina)
    seconds: 9,                 // how long one burst lasts
    stamina: 3,                 // extra stamina for 100 m of it
  },
  /* leaving a fight: the chance is on the button before you press it */
  leave: {
    base: .62,                  // against something just as quick as you
    perSpeed: .9,               // + or - for being quicker or slower
    perLevel: .02, levelMost: .2,   // off for each level it has on you
    perTry: .18,                // each failed try makes the next one likelier
    least: .3, most: .95,
    failHurts: .75,             // you lose your turn, and its swing does this much
    headStart: 3,               // seconds before the ones that pursue come after you
    pursuits: 2,                // the same one follows you out of a fight at most this often
  },

  /* ---------- REAL STREETS: walking with GPS ----------
     The limits themselves are in js/aggro.js (STREET) and can't be raised from here, only lowered:
     nothing ever moves faster than a stroll or faster than you, a chase stops when you do, and
     how fast or how far you walk never helps. */
  street: {
    speed: .9,                  // metres a second at the very most (a normal walk is 1.4)
    ofYours: .65,               // and never more than this share of your own pace
    keeps: 22,                  // seconds a chase lasts at most
    hideSeconds: 4,             // stand still this long and it has lost you
    notice: 2.6, warns: 2.2,    // everything takes this much longer: you pass by slowly
    betweenSeconds: 240,
    most: 1,
  },

  /* ---------- words. {name} is the monster ---------- */
  words: {
    firstTap: 'It’s seen you. Tap your way out: turn corners, or duck into a Safe Room.',
    firstStreet: 'Something noticed you. No rush: stop somewhere safe and it loses you.',
    firstWarn: 'You’re on its patch. Back off a bit and it’ll calm down.',
    sneakOn: 'Sneaking', sneakOff: 'Walking normally',
    sneakTap: 'Sneaking: slower and quieter. Get close to something that hasn’t noticed you.',
    sneakStreet: 'Sneaking. Just walk normally. Stop for a moment before you attack.',
    waitStill: 'Stand still a moment and it won’t see it coming. Tap again to go now.',
    ambush: 'It never saw you. Your first hit lands harder', ambushFree: 'It never saw you. Your first hit lands harder and it misses its turn',
    pounce: '{name} gets the first swing. Dodge!',
    lost: 'It lost you', noSwitch: 'Not while something’s after you. Lose it first.',
    ran: 'You leg it', runFailed: 'It’s in your way', follows: '{name} is coming after you',
  },
};
