/* =====================================================================
   SPECIES: what you can become on Floor 3        guide: docs/ADD-A-CLASS.md
   Chosen first, before a class. Everybody is offered three, picked by
   `fits` from how they've played so far; the rest are in a longer list.
   from    'books' = a kind from the Dungeon Crawler Carl books, 'ours'
   about   one or two lines, the Showrunner's words
   gift    what it can do: a name and a plain sentence
   catch   what it costs, if anything
   leans   the stats it's good at, best first (strength, constitution,
           dexterity, intelligence, charisma). Numbers go in `stats` once
           the stats page in docs/ has settled them
   body    (not there yet) how it looks: height, build, ears, tail, horns, skin.
           It goes here, on the same entry, so each species is one entry in
           one file. The hero files read it; nothing else does
   fits    who gets offered it. Points for each thing that's true:
             weapon: ['punch']        how your weapon is used
             achievement: ['smush']   ones you have
             beaten: ['green_slime']  monsters you've beaten a lot
             likes: 'close'           close = you win on low health · clean =
                                      you're hardly hit · bold = you pick on
                                      bigger things · careful = you run ·
                                      loud = you've many viewers
   ===================================================================== */
export default {
  human:        { from: 'books', name: 'Human', about: 'The one you came as. Hardly used on the inside.', gift: { name: 'Factory Settings', about: 'Learns everything at the normal speed, with no surprises.' }, leans: [], always: true },
  primal:       { from: 'books', name: 'Primal', about: 'What humans were before they invented chairs. Slow to start. It doesn’t stop.', gift: { name: 'No Ceiling', about: 'Every skill can go further than anybody else’s.' }, catch: 'A little worse at everything on day one.', leans: ['constitution', 'dexterity'], fits: { weapon: ['punch'], achievement: ['unarmed_combat', 'knuckle_sandwich'], likes: 'bold' } },
  cat:          { from: 'books', name: 'Cat', about: 'Nine lives, no apologies. Viewers go up the moment you sit down.', gift: { name: 'Adored', about: 'More viewers for everything you do.' }, catch: 'Won’t be told.', leans: ['charisma', 'dexterity'], fits: { achievement: ['they_like_me'], likes: 'loud' } },
  doppelganger: { from: 'books', name: 'Doppelganger', about: 'Could be anyone. Has been, on Tuesdays.', gift: { name: 'Spitting Image', about: 'Once a day, look like the last thing you beat.' }, leans: ['charisma', 'intelligence'], fits: { achievement: ['clothing_hoarder'], likes: 'clean' } },
  changeling:   { from: 'books', name: 'Changeling', about: 'Like a Doppelganger, but it’s a phase. Several phases.', gift: { name: 'Second Thoughts', about: 'Change your species again, once, on a later floor.' }, leans: ['dexterity', 'charisma'], fits: { achievement: ['clothing_hoarder'], beaten: ['coat_stalker'] } },
  skyfowl:      { from: 'books', name: 'Skyfowl', about: 'An eagle with posture. Refuses to discuss chicken.', gift: { name: 'Bird’s-Eye View', about: 'Sees Stairwells and bosses from much further away.' }, leans: ['dexterity', 'intelligence'], fits: { weapon: ['throw'], likes: 'clean' } },
  tigran:       { from: 'books', name: 'Tigran', about: 'Tall, striped, and very rarely asked to repeat itself.', gift: { name: 'Pounce', about: 'The first hit of a fight lands harder.' }, leans: ['strength', 'dexterity'], fits: { achievement: ['that_was_rude'], weapon: ['punch', 'overhead'] } },
  crocodilian:  { from: 'books', name: 'Crocodilian', about: 'Eighty million years without a redesign. Why would they.', gift: { name: 'Thick Hide', about: 'Armour you can’t take off.' }, leans: ['strength', 'constitution'], fits: { weapon: ['overhead'], achievement: ['load_bearing'] } },
  fathom_dwarf: { from: 'books', name: 'Fathom Dwarf', about: 'A dwarf from the bottom of the sea. Short, damp and structurally sound.', gift: { name: 'Under Pressure', about: 'Gets tougher as its health goes down.' }, leans: ['constitution', 'strength'], fits: { likes: 'close', achievement: ['by_a_thread'] } },
  hobgoblin:    { from: 'books', name: 'Hobgoblin', about: 'A goblin who passed the exam. Good with fuses, worse with neighbours.', gift: { name: 'Blast Radius', about: 'Things that explode do more, and hurt you less.' }, leans: ['intelligence', 'constitution'], fits: { achievement: ['boom', 'war_criminal'], beaten: ['goblin', 'goblin_engineer'] } },
  sasquatch:    { from: 'books', name: 'Sasquatch', about: 'Always slightly out of focus. We’ve cleaned the lens.', gift: { name: 'Blurry', about: 'Monsters notice you later.' }, leans: ['strength', 'constitution'], fits: { likes: 'careful', achievement: ['yellow_bellied'] } },
  igneous:      { from: 'books', name: 'Igneous', about: 'Rock, but the exciting kind. Warm to the touch. Don’t touch.', gift: { name: 'Hot Under the Collar', about: 'Whatever hits you gets a little burnt.' }, catch: 'Slow to dodge.', leans: ['constitution', 'strength'], fits: { weapon: ['overhead'], beaten: ['bad_llama'] } },
  frost_maiden: { from: 'books', name: 'Frost Maiden', about: 'Any gender, one temperature.', gift: { name: 'Cold Snap', about: 'Now and then a hit freezes them for a turn.' }, leans: ['intelligence', 'dexterity'], fits: { achievement: ['got_your_goat'], beaten: ['chilly_goat'] } },
  amazonian:    { from: 'books', name: 'Amazonian', about: 'Seven feet tall. Every shelf is a low shelf.', gift: { name: 'Long Reach', about: 'Spears and sticks do more.' }, leans: ['strength', 'charisma'], fits: { weapon: ['thrust'] } },
  lajabless:    { from: 'books', name: 'Lajabless', about: 'Beautiful, magical, one hoof. We don’t mention the hoof. We’ve mentioned it.', gift: { name: 'Charmed, I’m Sure', about: 'Sometimes a monster forgets to take its turn.' }, leans: ['charisma', 'intelligence'], fits: { likes: 'loud' } },
  /* ours */
  pigeonfolk:   { from: 'ours', name: 'Pigeonfolk', about: 'Afraid of nothing. Not cars. Not you. Especially not signs.', gift: { name: 'Crumbs', about: 'Finds a snack after some fights.' }, leans: ['charisma', 'constitution'], fits: { achievement: ['hydration'] } },
  trolley_born: { from: 'ours', name: 'Trolley-Born', about: 'Raised by shopping trolleys in a car park. Lovely manners. Pulls to the left.', gift: { name: 'Room for One More', about: 'Carries more than anybody.' }, leans: ['constitution', 'dexterity'], fits: { achievement: ['unwanted_item'], beaten: ['feral_trolley'] } },
  lamplighter:  { from: 'ours', name: 'Lamplighter', about: 'Glows. Can’t help it. Terrible at hide and seek.', gift: { name: 'Night Light', about: 'Dark floors aren’t dark, and shadows take more damage.' }, leans: ['intelligence', 'charisma'], fits: { beaten: ['lampjaw', 'penny_wisp'] } },
  half_sofa:    { from: 'ours', name: 'Half-Sofa', about: 'The top half is you. The bottom half seats two.', gift: { name: 'Sit This One Out', about: 'Rests twice as fast, anywhere.' }, catch: 'Stairs are a conversation.', leans: ['constitution'], fits: { achievement: ['well_rested', 'bulky_waste'] } },
  understudy:   { from: 'ours', name: 'Understudy', about: 'Has waited nine hundred years for you to be ill.', gift: { name: 'I Know the Lines', about: 'Copies the last special move used on you.' }, leans: ['intelligence', 'dexterity'], fits: { likes: 'clean', achievement: ['perfectionist'] } },
};
