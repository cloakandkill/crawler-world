/* =====================================================================
   CRAWLER WORLD: FRIENDS, CHAT, GIFTS, TRADES, PARTIES, BOARDS, VOTES
   ---------------------------------------------------------------------
   Numbers, names and lists for everything social except guilds
   (content/guilds.js) and the words on the screens (content/social-text.js).
   Guide: docs/SOCIAL.md

   Lines marked RULES are also built into the Firebase rules. After you
   change one:   node tools/make_rules.mjs   then publish the new rules
   (docs/FIREBASE-SETUP.md). Until you publish, Firebase keeps the old limit.
   ===================================================================== */
export const SOCIAL = {
  on: true,                       // false hides the Social button and everything behind it

  /* ---------- friends ---------- */
  friends: {
    max: 60,                      // most friends one player can have
    searchResults: 12, searchMinLetters: 2,
    onlineMinutes: 15,            // "online" means played in about the last 15 minutes
    heartbeatMinutes: 4,          // how often your public card is refreshed while you play
    refreshMinutes: 5,            // how often friends' level, online dot and Fan Box votes are looked up again
    /* friendship levels: both friends share one points total.
         points   needed to reach this level
         tradeFee gold each side pays per trade (use any whole number)
         stickers which sticker sets open in your chat (content/stickers.js)
         giftRolls extra prizes in care packages from this friend            */
    levels: [
      { name: "New contact",    points: 0,    colour: "#9aa4ad", tradeFee: 20, stickers: ["basic"], giftRolls: 0 },
      { name: "Good company",   points: 60,   colour: "#57c785", tradeFee: 12, stickers: ["basic", "dungeon"], giftRolls: 0 },
      { name: "Trusted",        points: 250,  colour: "#4fa3ff", tradeFee: 6,  stickers: ["basic", "dungeon"], giftRolls: 1 },
      { name: "Battle-bonded",  points: 800,  colour: "#b46bff", tradeFee: 2,  stickers: ["basic", "dungeon", "star"], giftRolls: 1 },
      { name: "Ride or die",    points: 2000, colour: "#ffb020", tradeFee: 0,  stickers: ["basic", "dungeon", "star"], giftRolls: 2 },
    ],
    /* points for doing things together, and the most one pair can earn from each in a day */
    points:   { chat: 2,  gift: 12, giftOpen: 4, trade: 30, vote: 6,  partyWin: 10, together: 15, duel: 20 },
    dailyCap: { chat: 20, gift: 12, giftOpen: 8, trade: 60, vote: 12, partyWin: 50, together: 60, duel: 60 },
    pointsPerWrite: 60,           // RULES
    pointsPerDay: 300,            // RULES: both friends together
    pointsEverySeconds: 12,       // sent in batches at most this often (the rules allow every 10 s)
  },

  /* ---------- favorites: the few friends you root for ----------
     Each player has this many to give. Being somebody's favorite adds to
     your Viewer Count for as long as they keep you there. */
  favorites: {
    each: 3,                      // RULES
    viewersPerFavorite: 40,       // added to your lowest Viewer Count, per person who picked you
    mostCounted: 10,
    checkEveryMinutes: 20,
  },

  /* ---------- chat (friends, party and guild) ---------- */
  chat: {
    maxLetters: 300,              // RULES
    gapSeconds: 1.5,              // one message per this long (the rules allow one a second)
    page: 30,                     // messages loaded at a time
    keep: 200,                    // older ones are deleted, which keeps Firebase free
    emotes: ["😀", "😂", "😍", "😮", "😢", "😡", "👍", "👋", "🎉", "🔥", "💀", "💪", "🙏", "❤️", "🗡️", "🛡️", "📺", "🎁"],
  },

  /* ---------- care packages: a small present a day for each friend ----------
     what is one of the reward lines the game understands (docs/SOCIAL.md, "Rewards") */
  gifts: {
    perDay: 5,                    // how many you can send a day
    openPerDay: 20,
    rolls: 1,                     // prizes in each, plus the friendship level's giftRolls
    prizes: [                     // weight: bigger = more often
      { weight: 40, reward: { gold: [10, 25] } },
      { weight: 25, reward: { xp: [10, 20] } },
      { weight: 20, reward: { heal: 1 } },
      { weight: 14, reward: { box: "adventurer", tier: "bronze" } },
      { weight: 1,  reward: { box: "adventurer", tier: "silver" } },
    ],
  },

  /* ---------- other players on the map ----------
     One switch: seen or hidden. Everybody starts hidden until they answer the
     guide's question. Being seen means: while you play, everyone close by sees
     you somewhere inside a rough map square, and friends see your exact spot. */
  nearby: {
    roughLetters: 7,              // RULES (5 to 7): how rough. 7 = a square about 150 m wide, 6 = about 1 km, 5 = about 5 km
    steadyMetres: 40,             // you must be this far outside the old square before a new one is shared
    minutes: 3,                   // RULES (1 to 10): a lost connection takes you off the map after this long. Closing the game does it at once
    refreshSeconds: 75,           // how often the square is renewed (shorter than minutes above)
    idleMinutes: 6,               // no touch and no step for this long doesn't count as playing
    showOnMap: true,
    mostAround: 40,               // RULES (5 to 60): the most players looked up around you
    mapMost: 12, mapGapMetres: 14,  // how many are drawn, and how far they stay from your own hero
    togetherEveryMinutes: 10,     // friends whose squares touch earn "together" points this often
    /* friends only. It is only sent while a friend is close by */
    exact: { minutes: 3, everySeconds: 20, gapMetres: 4 },   // minutes: RULES (1 to 5)
  },

  /* ---------- trades ---------- */
  trade: {
    mostItems: 3,                 // RULES: things on each side of a trade
    mostGold: 5000,               // RULES
    openAtOnce: 5,                // how many of your own offers can wait
    historyKeep: 40,
  },

  /* ---------- parties ---------- */
  party: {
    most: 6,                      // RULES: people in a party
    nameLetters: 24,              // RULES
    titleLetters: 24,             // RULES (all titles together)
    statusEverySeconds: 60,       // how often health and level are refreshed for the others
    /* the bonus grows with each OTHER member who is playing now */
    bonusPerMember: { xp: 0.05 }, bonusMost: { xp: 0.2 },
    /* your cut when somebody else in the party does one of these (event name: reward) */
    cut: {
      "boss.beaten":   { gold: 25, xp: 20 },
      "floor.cleared": { gold: 40, xp: 30 },
      "achievement":   { gold: 4 },
    },
    cutsPerDay: 30,
    /* "Let my party come to me": the way through Backstage in Safe Rooms (docs/PARTY-TELEPORT.md).
       Everybody is asked once, and nothing is shared until they say yes */
    come: {
      minutes: 3,                 // RULES (1 to 10): a lost connection closes your door after this long. Closing the game does it at once
      refreshSeconds: 75,         // how often it is renewed (shorter than minutes above)
      doorMetres: 640,            // only a Safe Room closer to you than this counts as "near you"
      nearMetres: 700,            // party members closer than this see each other's exact spot
      moveSeconds: 4,             // walking with GPS: the exact spot is sent this often at most. Tapping sends the route once
      lookAgainSeconds: 20,       // how soon a closed door is tried again
    },
    titles: ["Royal Shield", "Snack Bearer", "Chief Regret Officer", "Trap Finder (By Foot)", "Head of Loot", "Designated Screamer", "Camera Favorite", "Interim Hero"],
    names: ["The Backup Plan", "Bin-Lid Brigade", "Four Bad Ideas", "Stairs? What Stairs?", "Moderately Doomed", "The Understudies"],
  },

  /* ---------- duels: a friendly fight with a friend, at any distance ----------
     Both pick a move at the same moment, then dodge each other's. Nobody loses
     health, gear or gold by it. No snacks allowed. */
  duel: {
    askSeconds: 45,               // how long a challenge waits for an answer
    health: 2.2,                  // both fight with this many times their normal health
    even: 0.7,                    // evens out levels and gear: 0 = everything counts, 1 = nobody has an advantage
    chooseSeconds: 20,            // then the first move is picked for you
    patienceSeconds: 35,          // no sign of the other one for this long ends the duel without a winner
    staleSeconds: 90,             // RULES (45 to 600): an abandoned duel can be replaced after this
    windUp: 1.15, gap: 0.6,       // seconds you get to dodge the first strike, and each one after it
    faster: 0.04, fastest: 0.6,   // every round the strikes come this much faster, down to this share of the time
    perfectFakes: true,           // a Perfect hit makes the other one's dodge ring fake
    stunned: 0.5,                 // after a stunning move, their next hit does this share of its damage
    reward: { win: { gold: [15, 25], xp: [15, 25] }, lose: { gold: 5, xp: 8 }, draw: { gold: 10, xp: 12 } },
    rewardsPerDay: 5,             // after this many a day, duels are for the glory
  },

  /* ---------- party bosses: whenever somebody in a party fights a boss, the rest can join in ----------
     The boss's health is shared. Everybody still in it when it falls gets the whole reward. */
  raid: {
    on: true,
    healthPerHelper: 0.65,        // each one who joins adds this share of the boss's health
    helperXp: 0.75,               // share of the boss's XP for the ones who joined
    sameFloor: true,              // only members on the same floor can join
    joinSeconds: 60,              // how long the Join button stays up
    staleSeconds: 60,             // RULES (45 to 600): nobody heard from for this long, and a new fight can start
    fallen: { gold: 20, xp: 20 }, // for a member who was knocked out before the others finished it
    helpersShown: 3,              // how many of the others stand on the stage with you
  },

  /* ---------- weekly boards ----------
     A week starts on Monday at startHourUTC, the same moment for everyone. */
  boards: {
    startHourUTC: 5,              // RULES: 5 = midnight Eastern in winter
    show: 10,
    pointsPerDay: 1000,           // RULES: most show points a player can earn in a day
    writeEverySeconds: 60,        // RULES (30 at least)
    /* show points: event name in the game: points. Conditions can be added in js/social/boards.js */
    points: { "fight.won": 5, "boss.beaten": 60, "floor.cleared": 120, "achievement": 20, "quest.done": 20 },
    /* finishing last week on the Top Ten: rank from, rank to, reward (claimed once, on the next visit) */
    prizes: [
      { from: 1, to: 1,  reward: { box: "patron", tier: "gold" } },
      { from: 2, to: 3,  reward: { box: "patron", tier: "silver" } },
      { from: 4, to: 10, reward: { box: "patron", tier: "bronze" } },
    ],
    leastPlayers: 3,              // no prizes until this many people played that week
  },

  /* ---------- Fan Box votes: friends choose one of three prizes ---------- */
  votes: {
    minutes: 60,                  // RULES (at most a day)
    options: 3,                   // RULES
  },
};
