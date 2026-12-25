/* =====================================================================
   CRAWLER WORLD: CHAT STICKERS
   ---------------------------------------------------------------------
   To add one: copy a line and give it a new id.
     set     basic (everyone), dungeon, star: opened by friendship level
             (content/social.js, friends.levels). Party and guild chats use
             the best level you have with anyone.
     face    happy, grin, wow, sleep, wink, fierce, sad, proud
     prop    wave, star, heart, spark, zzz, swap, bolt, skull, box, crown, rat, stairs
     colour  the body
   The drawing is made by js/social/art.js.
   ===================================================================== */
export const STICKERS = [
  { id: "hi",      set: "basic",   label: "Hi!",          face: "happy",  colour: "#ffb347", prop: "wave" },
  { id: "gg",      set: "basic",   label: "Nice kill",    face: "grin",   colour: "#4fbf6a", prop: "star" },
  { id: "thanks",  set: "basic",   label: "Thanks!",      face: "happy",  colour: "#ff8ab0", prop: "heart" },
  { id: "wow",     set: "basic",   label: "WHAT",         face: "wow",    colour: "#4fa8f0", prop: "spark" },
  { id: "sleepy",  set: "basic",   label: "Safe Room nap", face: "sleep", colour: "#9b7bd0", prop: "zzz" },
  { id: "trade",   set: "basic",   label: "Trade?",       face: "wink",   colour: "#ffd84a", prop: "swap" },
  { id: "help",    set: "basic",   label: "Help!!",       face: "sad",    colour: "#e8402a", prop: "bolt" },
  { id: "dead",    set: "dungeon", label: "I died",       face: "sad",    colour: "#8f98a5", prop: "skull" },
  { id: "loot",    set: "dungeon", label: "LOOT",         face: "wow",    colour: "#f0a020", prop: "box" },
  { id: "rat",     set: "dungeon", label: "Rats. Again.", face: "fierce", colour: "#a08a6a", prop: "rat" },
  { id: "stairs",  set: "dungeon", label: "Found stairs", face: "grin",   colour: "#38b2d8", prop: "stairs" },
  { id: "boss",    set: "dungeon", label: "Boss time",    face: "fierce", colour: "#d23c5a", prop: "bolt" },
  { id: "star",    set: "star",    label: "Fan favorite", face: "proud",  colour: "#b46bff", prop: "crown" },
  { id: "onair",   set: "star",    label: "We're on TV",  face: "happy",  colour: "#ff6fae", prop: "star" },
];
