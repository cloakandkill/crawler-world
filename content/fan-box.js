/* =====================================================================
   FAN BOXES: WHAT THE UNIVERSE VOTED FOR          guide: docs/FAN-BOXES.md
   Out there, everybody watching votes on what you get. Some of them want you
   to live. The rest want to see your face. When you open a Fan Box, three
   things stand for election: one you NEED, one that TROLLS you and one on a
   WHIM. All three are chosen by how you're really doing at that moment.
   Nobody you know has to vote. Like every box it opens only in a Safe Room.

   earn      event name: a box every so many times. 1 = each time
   tiers     how good the box is: chances, bigger = more often
   moods     who wins, for each tier: chances again
   prizes    how many of the three you get: 1 = the winner, 2 = second place too
   youPick   the rare one: this share of the boxes of that tier lets YOU choose
             one of the three. With the chances here about one Fan Box in 40.
             In the books it happened once (docs/LOOT-ODDS.md)

   needs, trolls, whims: the candidates. One line each:
     when    only when all of this is true about the player. The words are in
             FACTS in js/systems/fan.js: health: '<=40', meals: 0, justLost: true ...
             No `when` = always possible
     weight  bigger = picked more often (1 if you leave it out)
     gives   { snack: ['healing_potion'], n: 2 }   food, drink or potions. n = how many in a
                                           Bronze box; each better tier adds as many again
             { gear: 'worst' }             something to wear. 'worst' = wherever yours is weakest,
                                           'empty' = where you wear nothing,
                                           'any', or one place: 'weapon', 'head', 'legs' ...
                                           In `needs` it always beats what they wear there
               powers: ['nimble']          with one of these powers (content/effects.js)
               catches: ['squeaky']        and one of these drawbacks
             { look: true }                something for Customize you don't have. Or one place: 'hat'
             { odd: true }                 junk (content/oddments.js). Or a list: ['wet_leaf']
     why     what the System AI says about it, one at random. {level}, {gold}, {health}, {meals},
             {monster} (who beat you last), {place} (where the gear goes, as in `places`) and {share}
             (its share of the vote) are filled in. A line with a word that has no answer is skipped,
             so give each candidate one line without {place}
   After a change: node tools/check.mjs opens thousands of them for ten very
   different players and shows what each one gets.
   ===================================================================== */
export default {
  earn: { 'floor.cleared': 1, 'boss.beaten': 4, 'level.up': 6 },
  tiers: { bronze: 60, silver: 30, gold: 9, platinum: 1 },
  moods: {
    bronze:    { need: 45, troll: 38, whim: 17 },
    silver:    { need: 52, troll: 33, whim: 15 },
    gold:      { need: 62, troll: 25, whim: 13 },
    platinum:  { need: 70, troll: 20, whim: 10 },
    legendary: { need: 75, troll: 15, whim: 10 },
  },
  prizes: { bronze: 1, silver: 1, gold: 2, platinum: 3, legendary: 3 },
  youPick: { bronze: 0, silver: .03, gold: .12, platinum: .5 },

  words: {
    earned: 'The whole universe is voting on this one',        // under its name in your list of boxes
    news: 'A Fan Box! The universe is voting on what’s in it. Open it in a Safe Room.',
    counting: 'The universe has voted',                         // above the three candidates
    votes: '{n} votes',
    won: 'Winner', second: 'Second place comes too', all: 'You get all three',
    moods: { need: 'You need it', troll: 'It’s funnier', whim: 'Nobody knows why' },
    choose: 'It’s a tie. You choose: take one',
    owned: 'You had that already, so here’s this',
  },
  places: { weapon: 'weapon', head: 'head', body: 'chest', back: 'back', hands: 'hands', legs: 'legs' },   // extras have none
  /* how many voted: a number from here, then one of these words */
  crowd: { from: 2, to: 940, words: ['million', 'billion', 'billion', 'trillion'] },

  needs: [
    { id: 'patch_up',  when: { health: '<=45' }, weight: 4, gives: { snack: ['healing_potion'], n: 1 }, why: ['You came in here on {health}% health. A lot of mothers watch this show.', '{health}% health. Somebody’s grandmother organised the whole vote.'] },
    { id: 'no_food',   when: { meals: 0 }, weight: 5, gives: { snack: ['crawler_biscuit', 'flat_cola', 'cone_of_chips', 'pickled_egg'], n: 2 }, why: ['You’re carrying nothing to eat. A planet that doesn’t have mouths is very upset about it.', 'They looked in your bag. No food. They looked again, in case it was a joke.'] },
    { id: 'low_food',  when: { meals: '<=2' }, weight: 2, gives: { snack: ['healing_potion', 'crawler_biscuit', 'flat_cola'], n: 1 }, why: ['You’re down to {meals} healing snacks. The audience has done the sums. It’s bad sums.'] },
    { id: 'tired',     when: { stamina: '<=35' }, weight: 3, gives: { snack: ['vinegar_shandy'], n: 2 }, why: ['You’re running on fumes. This is mostly fumes, but better ones.'] },
    { id: 'dry_wand',  when: { mana: '<=40' }, weight: 3, gives: { snack: ['mana_potion'], n: 2 }, why: ['You’ve run out of magic in front of nine billion people. They passed a hat round.'] },
    { id: 'caster',    when: { mana: '>40' }, gives: { snack: ['mana_potion'], n: 1 }, why: ['The wizards’ union voted as one. They don’t want you to win. They want more explosions.'] },
    { id: 'bare_place', when: { empty: '>=1' }, weight: 6, gives: { gear: 'empty' }, why: ['You’re wearing nothing on your {place}. Eleven galaxies noticed. Some of them wrote in.', 'Your {place}: bare. On television. At this hour. This was the emergency option.', 'You had an empty spot. A moon called Barry can’t stand an empty spot.'] },
    { id: 'bare_hands', when: { armed: false }, weight: 8, gives: { gear: 'weapon' }, why: ['You’ve been hitting things with your actual hands. The hands’ union stepped in.'] },
    { id: 'old_weapon', when: { armed: true, weaponBehind: '>=3' }, weight: 5, gives: { gear: 'weapon' }, why: ['Your weapon is {weaponBehind} levels behind you. It’s started calling you “sir”.'] },
    { id: 'worst',     weight: 4, gives: { gear: 'worst' }, why: ['Your {place} is your weak spot. There’s a chart. There’s a whole programme about it.', 'Three hundred analysts agree: it’s your {place}. It was always your {place}.', 'They’ve been worried about your {place} for a while. There’s a candle.', 'It’s better than what you’ve got. They held a whole debate about what you’ve got.'] },
    { id: 'beaten',    when: { justLost: true }, weight: 6, gives: { gear: 'worst', powers: ['stout', 'spite', 'shell', 'not_today', 'comeback'] }, why: ['The {monster} did you some damage. This was voted for by people who bet on you.', 'After what the {monster} did, somebody started a petition. This is the petition.'] },
    { id: 'beaten_snack', when: { justLost: true }, weight: 3, gives: { snack: ['healing_potion'], n: 2 }, why: ['For next time you meet the {monster}. There’s going to be a next time. They’ve booked it.'] },
    { id: 'runner',    when: { justFled: true }, weight: 5, gives: { gear: 'legs', powers: ['legs', 'exit', 'nimble'] }, why: ['You ran away beautifully. They’d like to see it with better shoes.'] },
    { id: 'strong_tea', when: { won: '>=10' }, gives: { snack: ['hot_curry_sauce'], n: 1 }, why: ['It makes you hit harder for a bit. The audience likes it when you hit harder. For a bit.'] },
    { id: 'big_day',   when: { streak: '>=6' }, weight: 2, gives: { snack: ['flapjack'], n: 1 }, why: ['{streak} wins in a row. They don’t want it to stop because you forgot lunch.'] },
    { id: 'standby',   gives: { snack: ['healing_potion', 'flapjack'], n: 1 }, why: ['The sensible vote. It’s been a long campaign and they had leaflets.', 'Voted for by everyone who turns the light off when they leave a room.'] },
  ],

  trolls: [
    { id: 'low_leaf',  when: { health: '<=45' }, weight: 5, gives: { odd: ['wet_leaf', 'apology_note', 'participation'] }, why: ['You came in on {health}% health, hoping for a potion. They knew. That’s why.', '{share}% of the vote, they’re telling me, and all of it laughing.'] },
    { id: 'hungry',    when: { meals: 0 }, weight: 5, gives: { odd: ['soggy_biscuit', 'concrete_cake', 'bent_fork'] }, why: ['You’ve got nothing to eat. This was the closest thing to food that isn’t.', 'They saw the empty bag. They sent something to not eat.'] },
    { id: 'tired_chair', when: { stamina: '<=35' }, weight: 4, gives: { odd: ['tiny_chair'] }, why: ['You look exhausted. Have a seat.'] },
    { id: 'poor',      when: { gold: '<=60' }, weight: 3, gives: { odd: ['loyalty_card', 'lottery_ticket', 'participation'] }, why: ['You’ve got {gold} gold. A lot of very rich people found that very funny.'] },
    { id: 'rich',      when: { gold: '>=5000' }, weight: 4, gives: { odd: ['smooth_pebble', 'left_sock', 'beige_paint'] }, why: ['You’re sitting on {gold} gold and they still had to buy you a present. This is that present.'] },
    { id: 'lost_medal', when: { justLost: true }, weight: 6, gives: { odd: ['participation', 'apology_note', 'instruction_9'] }, why: ['For your services to the {monster}.', 'The {monster} voted for this one. It’s allowed to. We checked.'] },
    { id: 'fled',      when: { justFled: true }, weight: 6, gives: { odd: ['traffic_light', 'door_handle'] }, why: ['For somebody who’s always on their way out.'] },
    { id: 'sneaky',    when: { sneaky: true }, weight: 5, gives: { gear: 'legs', powers: ['nimble', 'legs', 'mending'], catches: ['squeaky', 'loud'] }, why: ['You like creeping up on things. They thought these would help. They’re crying laughing.', 'So quiet. So careful. Not any more.'] },
    { id: 'loud_hat',  weight: 2, gives: { gear: 'head', powers: ['stout', 'keen', 'luck'], catches: ['big_headed', 'dazzling', 'confetti', 'narrated'] }, why: ['It’s good! It really is good. Now read the red bit.', 'They argued for hours about which red bit. This red bit.'] },
    { id: 'bad_boots', weight: 2, gives: { gear: 'legs', powers: ['stout', 'mending', 'luck'], catches: ['backwards', 'floaty', 'henpecked', 'heavy'] }, why: ['There’s a catch. The catch got more votes than the boots.', 'Whole worlds stopped work to see you walk in these.'] },
    { id: 'odd_blade', weight: 2, gives: { gear: 'weapon', powers: ['keen', 'embers', 'thirst'], catches: ['hiccupy', 'sorry', 'sneezy', 'loud'] }, why: ['A fine weapon, with one small personality problem.'] },
    { id: 'whiff',     when: { floor: '>=2' }, gives: { gear: 'body', powers: ['stout', 'spite', 'mending'], catches: ['smelly', 'stormy'] }, why: ['It’s strong. In both ways.'] },
    { id: 'tiny_snack', when: { meals: '>=8' }, weight: 3, gives: { snack: ['pickled_egg'], n: 1 }, why: ['You’re carrying {meals} things to eat. They wanted to see if you’d take one more. It’s an egg.'] },
    { id: 'silly_hat', weight: 4, gives: { look: 'hat' }, why: ['It does nothing. It goes on your head. Four star systems are begging you.', 'You don’t have to wear it. They have made it very clear that you have to wear it.'] },
    { id: 'junk',      weight: 6, gives: { odd: true }, why: ['A landslide. They didn’t even read the other two.', 'The slogan was “Imagine the Face”. It won by a mile. There’s your face. Lovely.', 'You were hoping for a sword. They could tell. That’s the whole joke.', 'We asked why. They said “no reason” and then they fell off their chairs.'] },
  ],

  whims: [
    { id: 'look',      weight: 5, gives: { look: true }, why: ['The fashion planets got organised for once.', 'Some of them voted for your health. These ones voted for your outfit.'] },
    { id: 'dinner',    weight: 4, gives: { snack: ['cone_of_chips', 'one_flavour_crisps', 'fried_choc_bar', 'pickled_egg'], n: 1 }, why: ['A moon full of chefs all voted for their own dish. This one had the most cousins.', 'They’d never seen one of these before. They’d like to see one eaten.'] },
    { id: 'fizz',      weight: 2, gives: { snack: ['vinegar_shandy', 'flat_cola'], n: 1 }, why: ['A drinks company voted nine hundred million times. That’s allowed. We checked. It shouldn’t be.'] },
    { id: 'any_gear',  weight: 4, gives: { gear: 'any' }, why: ['They shut their eyes and pointed. Most of them don’t have eyes. Or fingers.', 'The ballot was upside down. This is what “no opinion” looks like.'] },
    { id: 'keepsake',  weight: 4, gives: { odd: true }, why: ['Somebody out there loved this. They wanted you to have it. Look after it.', 'One very old, very quiet planet voted for this. They won’t say why. They waved.'] },
    { id: 'duck',      weight: 1, gives: { odd: ['rubber_duck'] }, why: ['The duck ran its own campaign.'] },
  ],
};
