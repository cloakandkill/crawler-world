/* =====================================================================
   CRAWLER WORLD: GUILDS
   ---------------------------------------------------------------------
   Ranks, the charter, the hall and its upgrades, renown, guild levels and
   weekly contracts. Guide: docs/GUILDS.md
   RULES = also in the Firebase rules (see the top of content/social.js).
   ===================================================================== */
export const GUILDS = {
  on: true,

  /* ---------- starting one ---------- */
  charter: { gold: 500, level: 3 },       // what the founder pays, and the level they need
  /* true = only while standing in a Safe Room. false = anywhere */
  needsSafeRoom: { charter: true, upgrade: true, chest: true },
  nameLetters: [3, 20],                   // RULES: shortest and longest name
  mottoLetters: 80,                       // RULES

  /* ---------- ranks ----------
     The numbers 1, 2 and 3 are fixed (Firebase checks them); the names are yours. */
  ranks: { 3: "Guildmaster", 2: "Officer", 1: "Member" },
  /* the lowest rank that may do each thing in a new guild. The guildmaster can change these in the game. */
  permissions: { invite: 1, take: 1, spend: 2 },
  /* always: officers and up remove members of a lower rank; only the guildmaster gives ranks and titles */

  /* ---------- room for members ----------
     members = base + each level of the "bunks" upgrade x perLevel */
  members: { base: 10, perLevel: 5 },     // RULES

  /* ---------- the vault ----------
     Gold goes in and is only ever spent on the hall, so nobody can run off with it. */
  vault: { mostPerGift: 5000 },           // RULES

  /* ---------- the guild chest ----------
     slots = base + each level of the "racks" upgrade x perLevel */
  chest: { base: 8, perLevel: 6 },        // RULES

  /* ---------- hall upgrades ----------
       id      never change it once people have bought it
       price   gold for level 1; level 2 costs twice that, level 3 three times, and so on   RULES
       most    highest level                                                               RULES
       perk    what each level adds. The game reads these:
                 xp, gold      more from fights (0.03 = 3%)
                 heal          faster healing while walking around (0.1 = 10%)
                 viewers       added to your lowest Viewer Count
               members and chest are counted by the two blocks above.
     To add one: copy a line, give it a new id, then make and publish the rules. */
  upgrades: [
    { id: "bunks",    icon: "bunks",   name: "Bunk Room",         price: 300, most: 4, perk: {},              text: "Room for {members} more members at each level." },
    { id: "racks",    icon: "racks",   name: "Gear Racks",        price: 200, most: 5, perk: {},              text: "{chest} more chest slots at each level." },
    { id: "yard",     icon: "yard",    name: "Training Yard",     price: 400, most: 5, perk: { xp: 0.03 },    text: "3% more experience from fights at each level." },
    { id: "counting", icon: "coins",   name: "Counting Room",     price: 400, most: 5, perk: { gold: 0.03 },  text: "3% more gold from fights at each level." },
    { id: "infirmary",icon: "cross",   name: "Infirmary",         price: 250, most: 3, perk: { heal: 0.15 },  text: "15% faster healing while you walk around, at each level." },
    { id: "studio",   icon: "camera",  name: "Broadcast Studio",  price: 500, most: 5, perk: { viewers: 25 }, text: "25 more viewers, always, at each level." },
  ],

  /* ---------- renown: what the guild earns from its members playing ---------- */
  renown: {
    perDay: 200,                          // RULES: most one member can add in a day
    writeEverySeconds: 60,                // RULES (30 at least)
    points: { "fight.won": 2, "boss.beaten": 25, "floor.cleared": 50, "achievement": 8, "quest.done": 8 },
  },
  /* guild levels, from all the renown ever earned. title = what the guild is called at that level */
  levels: [
    { renown: 0,     title: "Rented Room" },
    { renown: 500,   title: "Known Nuisance" },
    { renown: 1500,  title: "Local Favorite" },
    { renown: 4000,  title: "Prime-Time Guild" },
    { renown: 9000,  title: "Household Name" },
    { renown: 20000, title: "Galactic Sensation" },
  ],

  /* ---------- weekly contracts ----------
     Every guild gets the same one each week, picked from this list in turn. {n} = the number.
       event   which game event counts
       n       how many the guild needs together
     Everyone who added at least one gets the reward. */
  contracts: [
    { id: "cull",     event: "fight.won",     n: 60, text: "Win {n} fights between you", reward: { box: "adventurer", tier: "silver" } },
    { id: "bosses",   event: "boss.beaten",   n: 6,  text: "Beat {n} bosses between you", reward: { box: "boss", tier: "silver" } },
    { id: "spectacle",event: "achievement",   n: 12, text: "Earn {n} achievements between you", reward: { box: "patron", tier: "silver" } },
  ],
  contractStepsPerWrite: 40,              // RULES

  /* ---------- crests: an icon and two colours, picked by the guildmaster ---------- */
  crests: {
    icons: ["shield", "skull", "crown", "eye", "sword", "flame", "tv", "rat", "key", "star"],
    colours: ["#e5484d", "#f5a524", "#46c46e", "#38b2d8", "#6f7dff", "#b46bff", "#ff6fae", "#e8e2d0", "#7a8594", "#2b2f3a"],
  },
};
