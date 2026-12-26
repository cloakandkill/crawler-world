/* =====================================================================
   MAGIC: what enchanted gear does                 guide: docs/MAGIC-GEAR.md
   Every power and every catch is one entry here. Any item can use them:
     content/uniques.js   pieces with a fixed set (the books' and our own)
     content/rolls.js     which ones ordinary loot can come out with

   name    in the bag: "Spite"
   before  the word in front of a rolled item's name: "Squeaky Boots"
   after   the word behind it: "Boots of Spite"
   about   what it does, in plain words. {piece} shows that piece's number, so
           a stronger roll says a bigger number: {thorns} = "12%"
   does    the pieces it's made of (the list is PIECES in js/systems/gifts.js)
   stats   stats it adds or takes: { charisma: -2 }
   shows   what you see while walking and in fights. Words: SHOWS in
           js/view/oddities.js
   when    only works while: { empty: ['weapon'] } nothing worn there ·
           { swing: 'throw' } your weapon is used that way · { night: true }
   catch   1 to 3 = this is a drawback, and how heavy. A rolled item with a
           heavier catch gets stronger powers for it
   mark    wearing it once leaves this mark on you (see `marks` below)
   ===================================================================== */
export const RULES = {
  mostCatches: 3,        // you can't wear more drawbacks than this at once
  lifelineHours: 20,     // a "Not Today" works once in this many hours
  streakMost: 10,        // wins that count for pieces that grow with a streak
};

export default {
  /* ================= powers ================= */
  spite:     { name: 'Spite', before: 'Spiteful', after: 'Spite', icon: 'claws', about: '{thorns} of what hits you goes straight back.', does: { thorns: .14 } },
  thirst:    { name: 'Thirst', before: 'Thirsty', after: 'the Little Sip', icon: 'drop', about: 'Your hits heal you for {drain} of their damage.', does: { drain: .07 } },
  embers:    { name: 'Embers', before: 'Smouldering', after: 'Embers', icon: 'flame', about: 'What you hit keeps burning for another {burn} of the damage.', does: { burn: .16 }, shows: [{ do: 'sparks', colour: '#ff8a2a' }] },
  shell:     { name: 'Protective Shell', before: 'Shelled', after: 'the Protective Shell', icon: 'shield', about: 'You start every fight in a shell that takes damage worth {shell} of your health.', does: { shell: .14 } },
  not_today: { name: 'Not Today', before: 'Stubborn', after: 'Not Today', icon: 'heart', about: 'Once a day, a hit that would finish you doesn’t.', does: { lifeline: true } },
  double:    { name: 'Double Tap', before: 'Double', after: 'the Double Tap', icon: 'twins', about: '{echo} chance that your move lands once more, at half strength.', does: { echo: .16 } },
  keen:      { name: 'Pointed Remarks', before: 'Keen', after: 'Pointed Remarks', icon: 'spear', about: '{crit} more chance to hit twice as hard.', does: { crit: .08 } },
  avalanche: { name: 'Avalanche', before: 'Tumbling', after: 'the Avalanche', icon: 'fist', about: 'Your first hit of a fight does {firstHit} more damage.', does: { firstHit: 1.4 } },
  momentum:  { name: 'Momentum', before: 'Rolling', after: 'Momentum', icon: 'bolt', about: '{streak} more damage for every win in a row, up to ten, until you rest.', does: { streak: .015 } },
  nimble:    { name: 'Sidestepping', before: 'Nimble', after: 'Sidestepping', icon: 'dodge', about: '{dodge} more time to dodge.', does: { dodge: 1.12 } },
  mending:   { name: 'Mending', before: 'Mending', after: 'Mending', icon: 'heart', about: 'You heal {rest} faster while walking around.', does: { rest: 1.6 } },
  comeback:  { name: 'Comeback', before: 'Bouncing', after: 'the Comeback', icon: 'up', about: 'Once a fight, when you’re under a third, {secondWind} of your health comes back.', does: { secondWind: .16 } },
  showy:     { name: 'Showing Off', before: 'Showy', after: 'Showing Off', icon: 'eye', about: '{viewers} more viewers.', does: { viewers: 1.25 } },
  ideas:     { name: 'Big Ideas', before: 'Clever', after: 'Big Ideas', icon: 'spark', about: 'Intelligence, and {manaTurn} more mana every turn.', does: { manaTurn: 1 }, stats: { intelligence: 2 } },
  brawn:     { name: 'Brawn', before: 'Brawny', after: 'Brawn', icon: 'fist', about: 'Simply stronger.', stats: { strength: 3 } },
  stout:     { name: 'Stoutness', before: 'Stout', after: 'Stoutness', icon: 'plate', about: 'Harder to put down.', stats: { constitution: 3 } },
  fingers:   { name: 'Quick Fingers', before: 'Quick', after: 'Quick Fingers', icon: 'mitts', about: 'Faster, and better at throwing.', stats: { dexterity: 3 } },
  charm:     { name: 'Charm', before: 'Charming', after: 'Charm', icon: 'heart', about: 'People and monsters like you a bit more than they should.', stats: { charisma: 3 } },
  luck:      { name: 'Dumb Luck', before: 'Lucky', after: 'Dumb Luck', icon: 'box', about: '{boxChance} more chance of a Loot Box from ordinary monsters.', does: { boxChance: .05 } },
  pockets:   { name: 'Deep Pockets', before: 'Roomy', after: 'Deep Pockets', icon: 'coin', about: '{gold} more gold.', does: { gold: 1.3 } },
  notes:     { name: 'Taking Notes', before: 'Studious', after: 'Taking Notes', icon: 'help', about: '{xp} more XP.', does: { xp: 1.08 } },
  hush:      { name: 'Hush', before: 'Hushed', after: 'Hush', icon: 'foot', about: 'Monsters hear you {heard} less and see you {seen} less.', does: { heard: .65, seen: .88 } },
  legs:      { name: 'Long Legs', before: 'Tireless', after: 'the Long Walk', icon: 'walk', about: 'Everything takes {tiring} less stamina.', does: { tiring: .78 } },
  exit:      { name: 'Leaving Early', before: 'Slippery', after: 'Leaving Early', icon: 'run', about: '{leave} better chance to get out of a fight.', does: { leave: .15 } },
  frost:     { name: 'Frostbite', before: 'Frosty', after: 'Frostbite', icon: 'snow', about: '{freeze} chance each turn that it freezes and loses its next one.', does: { freeze: .07 }, shows: [{ do: 'sparks', colour: '#9fe8ff' }] },
  lamp:      { name: 'Seeing Things', before: 'Far-Sighted', after: 'Seeing Things', icon: 'eye', about: 'You see names on Stairwells, Safe Rooms and bosses from {sees} further.', does: { sees: 1.6 } },
  complaints:{ name: 'Complaints', before: 'Union', after: 'Complaints to Management', icon: 'crown', about: '{vsBoss} more damage to bosses.', does: { vsBoss: 1.14 } },
  fuse:      { name: 'Short Fuse', before: 'Volatile', after: 'the Short Fuse', icon: 'bomb', about: '{explosives} more damage with anything that goes off.', does: { explosives: 1.22 } },

  /* ================= catches: funny first, and always playable ================= */
  squeaky:   { catch: 1, name: 'Squeaky', before: 'Squeaky', icon: 'foot', about: 'Squeaks at every step. Monsters hear you from {heard} further.', does: { heard: 1.7 }, shows: [{ do: 'words', say: ['squeak', 'squeak', 'squeak!', 'eek', 'squonk'], sound: 'squeak', step: true }] },
  stormy:    { catch: 1, name: 'Stormy', before: 'Stormy', icon: 'drop', about: 'Your own rain cloud. Anything that should go off does {explosives} less, and wet socks cost {tiring} more stamina.', does: { explosives: .65, tiring: 1.12 }, shows: [{ do: 'cloud' }] },
  henpecked: { catch: 1, name: 'Henpecked', before: 'Henpecked', icon: 'bird', about: 'Chickens follow you and eat first: food and potions heal {snackPower} less.', does: { snackPower: .65 }, shows: [{ do: 'follow', model: 'chicken', n: 3, sound: 'cluck' }] },
  big_headed:{ catch: 2, name: 'Big-Headed', before: 'Big-Headed', icon: 'helm', about: 'Your head swells. It’s a bigger target: {dodge} less time to dodge.', does: { dodge: .85 }, shows: [{ do: 'head', size: 1.75 }] },
  backwards: { catch: 1, name: 'Backwards', before: 'Backwards', icon: 'swap', about: 'You walk backwards, and your moves swap places every turn.', does: { shuffle: true }, shows: [{ do: 'backwards' }] },
  sorry:     { catch: 2, name: 'Apologetic', before: 'Apologetic', icon: 'mitts', about: 'Apologises first: the first hit of a fight does {firstHit} less.', does: { firstHit: .45 }, shows: [{ do: 'words', say: ['Sorry!', 'So sorry', 'Excuse me', 'My fault', 'Pardon'], every: 9 }] },
  hiccupy:   { catch: 2, name: 'Hiccuping', before: 'Hiccuping', icon: 'potion', about: 'You hiccup. {mixup} chance that a different move comes out.', does: { mixup: .16 }, shows: [{ do: 'words', say: ['hic', 'HIC', 'hic!'], every: 5, hop: true }] },
  loud:      { catch: 1, name: 'Loud', before: 'Loud', icon: 'bell', about: 'Plays its own theme tune. Monsters notice you from {heard} further, and {caughtOut} of them swing first.', does: { heard: 1.4, seen: 1.15, caughtOut: .12 }, shows: [{ do: 'notes' }] },
  floaty:    { catch: 2, name: 'Floating', before: 'Floating', icon: 'feather', about: 'Your feet don’t reach the ground. No footing: {damage} less damage.', does: { damage: .92 }, shows: [{ do: 'lift', up: .75 }] },
  fragile:   { catch: 2, name: 'Fragile', before: 'Fragile', icon: 'box', about: 'Everything hurts you {hurt} more.', does: { hurt: 1.14 }, shows: [{ do: 'words', say: ['Careful!', 'Fragile!', 'This way up'], every: 12 }] },
  dozy:      { catch: 2, name: 'Dozy', before: 'Dozy', icon: 'bed', about: '{doze} chance each turn that you nod off and miss it.', does: { doze: .07 }, shows: [{ do: 'words', say: ['z', 'zz', 'Zzz'], every: 2.6, soft: true }] },
  smelly:    { catch: 1, name: 'Whiffy', before: 'Whiffy', icon: 'drop', about: 'You smell of it now. {viewers} fewer viewers, and nobody wants to stand near you.', does: { viewers: .82 }, stats: { charisma: -2 }, shows: [{ do: 'puffs', colour: '#9ad03a' }] },
  sneezy:    { catch: 1, name: 'Sneezy', before: 'Sneezy', icon: 'snow', about: '{sneeze} of your perfect hits are ruined by a sneeze and are only good.', does: { sneeze: .4 }, shows: [{ do: 'words', say: ['Achoo!', 'ah… ah…', 'ACHOO'], every: 10, hop: true }] },
  leaky:     { catch: 1, name: 'Leaky', before: 'Leaky', icon: 'coin', about: 'There’s a hole in it. {gold} less gold, and a trail of coins behind you.', does: { gold: .6 }, shows: [{ do: 'coins' }] },
  heavy:     { catch: 1, name: 'Unreasonably Heavy', before: 'Unreasonably Heavy', icon: 'anchor', about: 'The ground shakes when you walk. Everything takes {tiring} more stamina.', does: { tiring: 1.3 }, shows: [{ do: 'stomp' }] },
  shrunken:  { catch: 2, name: 'Shrinking', before: 'Shrinking', icon: 'foot', about: 'You’re about knee height. {damage} less damage, but you’re harder to see.', does: { damage: .88, seen: .8 }, shows: [{ do: 'size', k: .58 }] },
  overgrown: { catch: 2, name: 'Overgrown', before: 'Overgrown', icon: 'up', about: 'You’re a head taller than your own house. {dodge} less time to dodge, and visible from {seen} further.', does: { dodge: .9, seen: 1.35 }, shows: [{ do: 'size', k: 1.35 }] },
  bleeding:  { catch: 3, name: 'Hungry', before: 'Hungry', icon: 'jaws', about: 'It feeds on you: {bleeds} of your health every turn of a fight.', does: { bleeds: .015 }, shows: [{ do: 'puffs', colour: '#c81e3a', small: true }] },
  jinxed:    { catch: 1, name: 'Jinxed', before: 'Jinxed', icon: 'cat', about: 'A black cat walks with you. Monsters fake their swings {fakes} more often.', does: { fakes: 1.8 }, shows: [{ do: 'follow', model: 'black_cat', n: 1 }] },
  dazzling:  { catch: 1, name: 'Dazzling', before: 'Dazzling', icon: 'star', about: 'Glows, and leaves glowing footprints. Seen from {seen} further.', does: { seen: 1.5 }, shows: [{ do: 'prints' }, { do: 'sparks', colour: '#fff06a' }] },
  magnetic:  { catch: 1, name: 'Magnetic', before: 'Magnetic', icon: 'anchor', about: 'Cutlery circles you. Now and then a fork finds you: {hurt} more damage taken, {tiring} more stamina used.', does: { hurt: 1.05, tiring: 1.12 }, shows: [{ do: 'orbit', model: 'spoon', n: 5 }] },
  narrated:  { catch: 1, name: 'Narrated', before: 'Narrated', icon: 'sound', about: 'Tells everybody what you’re about to do. {caughtOut} of monsters swing first.', does: { caughtOut: .2 }, shows: [{ do: 'words', say: ['Meanwhile…', '…they walked on', 'Little did they know', 'Suddenly, nothing', 'It was a street'], every: 11 }] },
  confetti:  { catch: 1, name: 'Festive', before: 'Festive', icon: 'star', about: 'Throws confetti all day. You can’t sneak up on anything: heard from {heard} further.', does: { heard: 1.9 }, shows: [{ do: 'confetti' }] },

  /* ================= from the books' own pieces (docs/UNIQUES-FROM-THE-BOOKS.md) ================= */
  sepsis:    { only: true, name: 'Sepsis', icon: 'drop', about: '{poison} chance that a hit poisons it: it loses {poisonBite} of its health on each of its next turns, bosses a third of that.', does: { poison: .15, poisonBite: .05 } },
  impression:{ only: true, name: 'Good First Impression', icon: 'crown', about: 'Everybody wants to be on your good side.', stats: { charisma: 3 } },
  heir:      { only: true, catch: 3, name: 'A Claim to the Throne', icon: 'crown', about: 'Puts you in the Blood Sultanate’s line of succession. For good, even after you take it off. Bosses have heard, and hit you {bossHurt} harder while you wear it. The family will be waiting on Floor 9.', does: { bossHurt: 1.12 }, mark: 'blood_heir', shows: [{ do: 'puffs', colour: '#c81e3a', small: true }] },
  regrowth:  { only: true, name: 'Regeneration', icon: 'heart', about: 'You heal {rest} faster, and nothing can knock the wind out of you.', does: { rest: 2 } },
  shadow:    { only: true, name: 'Shadow', icon: 'cape', about: 'Monsters see you from {seen} closer. They have to look twice.', does: { seen: .75 } },
  iron_punch:{ only: true, name: 'Iron Punch', icon: 'gauntlet', about: 'Punches do {swing} more damage.', does: { swing: { punch: 1.12 } } },
  bloodlust: { only: true, name: 'Bloodlust', icon: 'star', about: 'Every hit on the same kind of monster makes the next do {grudgeKind} more, for as long as you wear it, up to 40%.', does: { grudgeKind: .02 } },
  skunk:     { only: true, name: 'Powerful Strike', icon: 'foot', about: 'Your first hit of a fight does {firstHit} more damage.', does: { firstHit: 1.35 } },
  hedgehog:  { only: true, name: 'Riot Spikes', icon: 'claws', about: '{thorns} of what hits you goes back through every piece of armor you wear.', does: { thorns: .12 } },
  butterfly: { only: true, name: 'Light on Your Feet', icon: 'feather', about: '{dodge} more time to dodge, and spells hit {spellDamage} harder.', does: { dodge: 1.1, spellDamage: 1.12 } },
  freeballing:{ only: true, name: 'Freeballing', icon: 'spark', about: '{damage} more damage while you wear nothing on your body and nothing on your back.', does: { damage: 1.18 }, when: { empty: ['body', 'back'] } },
  suffering: { only: true, catch: 3, name: 'Marked for Death', icon: 'skull', about: 'Once a fight has started nothing heals you until it’s over.', does: { noHeal: true }, shows: [{ do: 'puffs', colour: '#6a2a8a', small: true }] },
  marked:    { only: true, name: 'Divine Suffering', icon: 'up', about: '{streak} more damage for every win in a row, up to ten.', does: { streak: .025 } },
  gorgo:     { only: true, name: 'Avalanche', icon: 'plate', about: 'You are the momentum. Your first hit of a fight does {firstHit} more damage.', does: { firstHit: 1.5 } },
  prism:     { only: true, name: 'Prism Sight', icon: 'eye', about: 'Nothing fakes you out, and spells hit {spellDamage} harder.', does: { noFakes: true, spellDamage: 1.08 } },
  talon:     { only: true, name: 'Talon Strike', icon: 'claws', about: 'Teaches a move: Talon Strike.', does: { move: { id: 'talon_strike', name: 'Talon Strike', swing: 'thrust', hurts: 1.7, ring: .84, rest: 3, crit: .25, about: 'Straight down, claws first. Often hits twice as hard' } } },
  stipend:   { only: true, name: 'Town Stipend', icon: 'coin', about: 'Somewhere a town pays you taxes: {gold} more gold.', does: { gold: 1.35 } },
  worshipped:{ only: true, name: 'Worshippers', icon: 'eye', about: 'You see names from {sees} further, and {daydream} of monsters lose a turn admiring you.', does: { sees: 1.5, daydream: .05 } },
  shatter:   { only: true, name: 'Shatter', icon: 'shield', about: '{freeze} chance each turn that it drops what it’s holding and loses its next one.', does: { freeze: .06 } },
  buffet:    { only: true, name: 'Buffet', icon: 'bolt', about: 'Never runs out of bolts: {echo} chance that your move lands once more.', does: { echo: .2 } },
  slippers:  { only: true, name: 'Not a Sound', icon: 'foot', about: 'Monsters hear you {heard} less, and catching one unaware hurts it {ambush} more.', does: { heard: .4, ambush: 1.25 } },

  /* ================= our designed pieces: the power and the catch are one idea ================= */
  bait:      { only: true, name: 'Dinner Bell', icon: 'bell', about: 'When something comes to you first, you do {bait} more damage for that whole fight.', does: { bait: 1.3 } },
  weather:   { only: true, name: 'Local Lightning', icon: 'bolt', about: '{thunder} chance each turn that lightning hits it. The cleverer you are, the harder.', does: { thunder: .24 } },
  flock:     { only: true, name: 'The Flock', icon: 'bird', about: 'After each of your turns the chickens peck it for {flock} of a hit.', does: { flock: .2 } },
  dome:      { only: true, name: 'Room to Think', icon: 'spark', about: 'Spells hit {spellDamage} harder, and {manaTurn} more mana comes back every turn.', does: { spellDamage: 1.35, manaTurn: 2 } },
  moonwalk:  { only: true, name: 'Smooth Exit', icon: 'dodge', about: 'After a perfect dodge your next hit does {afterDodge} more damage.', does: { afterDodge: 1.55, dodge: 1.08 } },
  grovel:    { only: true, name: 'Not Sorry Any More', icon: 'fist', about: 'Every turn of a fight you do {warmup} more damage than the one before, up to six turns.', does: { warmup: .09 } },
  hiccup_hit:{ only: true, name: 'Hiccup Haymaker', icon: 'fist', about: 'A move that comes out by hiccup does {mixHit} more damage.', does: { mixHit: 2, mixup: .14 } },
  glitter:   { only: true, name: 'Star Quality', icon: 'star', about: '{viewers} more viewers, and {daydream} of monsters lose a turn staring.', does: { viewers: 1.5, daydream: .08 } },
  helium:    { only: true, name: 'Above It All', icon: 'feather', about: '{dodge} more time to dodge, and things you throw hit {swing} harder.', does: { dodge: 1.18, swing: { throw: 1.18 } } },
  naps:      { only: true, name: 'Power Nap', icon: 'bed', about: 'You heal {rest} faster on the street. In a fight, dozing off gives you {napHeal} of your health.', does: { rest: 2.5, napHeal: .12, doze: .05 } },
  handle:    { only: true, name: 'Nothing to Lose', icon: 'box', about: '{damage} more damage.', does: { damage: 1.22 } },
  cutlery:   { only: true, name: 'Everybody Joins In', icon: 'twins', about: '{echo} chance that the cutlery hits it as well.', does: { echo: .34 } },
  spoilers:  { only: true, name: 'Spoilers', icon: 'sound', about: 'It knows how this ends: {crit} more chance to hit twice as hard.', does: { crit: .16 } },
  bad_luck:  { only: true, name: 'Shared Misfortune', icon: 'cat', about: '{crit} more chance to hit twice as hard. It’s bad luck for both of you.', does: { crit: .13 } },
  party:     { only: true, name: 'Life of the Party', icon: 'star', about: '{viewers} more viewers, and food and drink heal {snackPower} more.', does: { viewers: 1.6, snackPower: 1.4 }, stats: { charisma: 3 } },
  growth:    { only: true, name: 'Growth Spurt', icon: 'up', about: 'Every win in a row makes you bigger and hit {streak} harder, up to ten. A rest puts you back.', does: { streak: .035 }, shows: [{ do: 'grow', each: .05 }] },
  target:    { only: true, catch: 2, name: 'Bigger Target', icon: 'eye', about: '{dodge} less time to dodge.', does: { dodge: .88 } },
  tiptoe:    { only: true, name: 'Below Notice', icon: 'foot', about: 'Monsters see and hear you {heard} less, swings go over your head ({dodge} more time to dodge), and catching one unaware hurts it {ambush} more.', does: { seen: .6, heard: .5, dodge: 1.2, ambush: 1.6 } },
  greed:     { only: true, name: 'Everything Has a Price', icon: 'coin', about: '{gold} more gold, and {boxChance} more chance of a Loot Box.', does: { gold: 1.7, boxChance: .05 } },
  blaster:   { only: true, name: 'Hot Hands', icon: 'bomb', about: '{explosives} more damage with anything that goes off, and it keeps burning for {burn} more.', does: { explosives: 1.2, burn: .18 } },
  sooty:     { only: true, catch: 1, name: 'On Fire, a Bit', icon: 'flame', about: 'You smoke. Seen from {seen} further, and everything hurts {hurt} more.', does: { seen: 1.3, hurt: 1.05 }, shows: [{ do: 'puffs', colour: '#4a4450' }, { do: 'sparks', colour: '#ff8a2a' }] },
  grievance: { only: true, name: 'Hurt Feelings', icon: 'shield', about: 'Every hit that lands on you makes yours {missed} stronger for the rest of the fight, up to six times.', does: { missed: .13 } },
  mirror:    { only: true, name: 'I Know You Are', icon: 'shield', about: '{thorns} of what hits you goes straight back.', does: { thorns: .38 } },
  stubborn:  { only: true, catch: 2, name: 'Stands Its Ground', icon: 'anchor', about: 'You’re not here to dodge: {dodge} less time to do it.', does: { dodge: .72 } },
  empty_hands:{ only: true, name: 'Empty Hands', icon: 'fist', about: 'With no weapon you do {damage} more damage and hit double {crit} more often.', does: { damage: 1.2, crit: .06, bareHands: 5.5 }, when: { empty: ['weapon'] } },
  grudge:    { only: true, name: 'Tactical Retreat', icon: 'run', about: '{leave} better chance to get out of a fight. The next one you start opens with a hit {grudge} harder.', does: { leave: .25, grudge: 1.9 } },
  coward:    { only: true, catch: 1, name: 'Yellow Streak', icon: 'run', about: 'A bit less damage, {damage}, and everybody can see the number on your back.', does: { damage: .93, seen: 1.15 }, shows: [{ do: 'words', say: ['bye!', 'nope', 'later', 'legs, go'], every: 9 }] },
};

/* =====================================================================
   MARKS: consequences that follow you, whatever you wear later. A mark is
   written in the save the first time you put the thing on, and stays.
   due     the floor where it catches up with you (shown on the Stats screen).
           In that floor's file a goal, a boss or a rule can ask for it:
             { use: 'bosses', ..., ifMark: 'blood_heir' }
   does    what it does from now on, made of the same pieces
   ===================================================================== */
export const MARKS = {
  blood_heir: { name: 'Heir to the Blood Sultanate', icon: 'crown', due: 9, about: 'You’re in the line of succession. The rest of the family would prefer a shorter line.', warn: 'This can’t be undone, not even by a keeper.', does: { viewers: 1.05 } },
};
