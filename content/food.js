/* =====================================================================
   FOOD AND DRINK IN SAFE ROOMS                 guide: docs/ADD-FOOD.md
   Everything the keepers sell, what it costs, what it does, and what they
   say while they sell it. See it all without playing: food.html

   1. rules     how much, how many, how prices move
   2. items     every food and drink
   3. menus     what each Safe Room sells, its daily specials, its lines
   Change something, then run  node tools/check.mjs  : it says what a price
   is worth, how many fights pay for it, and what you mistyped.
   ===================================================================== */

/* ---------- 1. the rules ---------- */
export const RULES = {
  perFloor: .1,            // each floor below the first costs this much more (monsters pay more there too)
  specialOff: .2,          // today's special is this much cheaper
  specialsADay: 3,         // how many of today's special one player can buy, each day, from each kind of room
  carryMost: 10,           // a keeper won't sell you more take-away once you carry this many of one thing
  tapMost: 5,              // the most in one press of Take away

  /* what the checker thinks things are worth, in gold. Not used in the game */
  fairPrice: { heals: 20, stamina: 16, mana: 8, pointMinute: .35, takeAway: 1.3 },   // for a whole bar; pointMinute = 1 stat point for 1 minute; take-away costs this much more
};

/* ---------- 2. the items ----------
   name, about   about is one line, under 90 letters
   kind          'food' or 'drink' (only changes the words: Eat or Drink)
   price         gold on Floor 1
   heals         share of your health it gives back: .3 = 30%
   stamina, mana the same, for those bars
   boost         { minutes: 10, stats: { strength: 4 } }   docs/STATS.md says what a point does
   hereOnly      true = eaten at the counter, can't be carried. That's why it's cheaper
   look          the picture: { draw, main, second, third, steam }
                 draw is one of the shapes in js/view/food-art.js: mug, cup, glass, can, bottle, carton,
                 bowl, plate, fryup, cone, popcorn, bag, bar, tin, bun, dog, sandwich, toast, pasty,
                 biscuit, egg, sweet, cake, nachos, wings, slush, potion
   An id that's also in content/items.js (flat_cola) only gets its price and picture here.
   Never rename or delete an id: somebody may have one in their bag. */
export const ITEMS = {
  /* ---- sold everywhere ---- */
  mug_of_tea:      { name: 'Mug of Tea', kind: 'drink', price: 6, heals: .1, stamina: .25, hereOnly: true, look: { draw: 'mug', main: '#23a5b8', second: '#b5652a', steam: true }, about: 'Hot, brown, and on your side. The mug stays here.' },
  probably_toast:  { name: 'Probably Toast', kind: 'food', price: 4, heals: .2, hereOnly: true, look: { draw: 'toast', main: '#e0a04a', second: '#fff0a0' }, about: 'It was bread. Then it was near a fire. The rest is trust.' },
  crawler_biscuit: { price: 7, kind: 'food', look: { draw: 'biscuit', main: '#d8a860', second: '#8a5a34' } },
  flat_cola:       { price: 11, kind: 'drink', look: { draw: 'can', main: '#d8433c', second: '#fff2d2' } },
  healing_potion:  { price: 19, kind: 'drink', look: { draw: 'potion', main: '#ff2b7c', second: '#ffb0d0' } },
  mana_potion:     { price: 8, kind: 'drink', look: { draw: 'potion', main: '#a467ff', second: '#d8c0ff' } },
  flapjack:        { price: 27, kind: 'food', look: { draw: 'bar', main: '#e0a040', second: '#23a5b8' } },

  /* ---- The Last Fish Supper ---- */
  cone_of_chips:   { name: 'Cone of Chips', kind: 'food', price: 8, heals: .3, look: { draw: 'cone', main: '#ffcf4a', second: '#fff2d2', third: '#ff6d1f' }, about: 'Wrapped in tomorrow’s news. Don’t read it.' },
  battered_thing:  { name: 'Battered Something', kind: 'food', price: 10, heals: .5, hereOnly: true, look: { draw: 'plate', main: '#e8a23c', second: '#7fae4a', third: '#ffcf4a' }, about: 'It lived in the sea, or near it, or had heard of it.' },
  pickled_egg:     { name: 'Pickled Egg', kind: 'food', price: 4, heals: .15, look: { draw: 'egg', main: '#f6f0d0', second: '#a8c060' }, about: 'The jar was here before the shop. The shop was built round it.' },
  vinegar_shandy:  { name: 'Vinegar Shandy', kind: 'drink', price: 8, stamina: .4, look: { draw: 'bottle', main: '#c87a2a', second: '#fff2d2' }, about: 'Wakes up parts of you that had handed in their notice.' },
  full_supper:     { name: 'The Full Supper', kind: 'food', price: 26, heals: 1, stamina: .4, hereOnly: true, look: { draw: 'plate', main: '#ffb02a', second: '#3dbf6a', third: '#fff2d2', steam: true }, about: 'Fish, chips, peas, a fork, a second fork. Mends all of you.' },
  hot_curry_sauce: { name: 'Curry Sauce, Hot', kind: 'food', price: 16, heals: .1, boost: { minutes: 10, stats: { strength: 4 } }, look: { draw: 'cup', main: '#d88a1a', second: '#ff3434', steam: true }, about: 'You’ll hit things harder. Mostly to take your mind off it.' },
  fried_choc_bar:  { name: 'Battered Chocolate Bar', kind: 'food', price: 21, heals: .4, stamina: .5, look: { draw: 'bar', main: '#e8a23c', second: '#5a2f1a' }, about: 'Illegal in four galaxies and one county.' },

  /* ---- Spin Cycle ---- */
  one_flavour_crisps: { name: 'Crisps, One Flavour Short', kind: 'food', price: 5, heals: .2, look: { draw: 'bag', main: '#a464ff', second: '#ecff2e' }, about: 'The packet says “Cheese and”. That’s all it says.' },
  rinse_noodles:   { name: 'Rinse Cycle Noodles', kind: 'food', price: 9, heals: .45, hereOnly: true, look: { draw: 'cup', main: '#ff2b84', second: '#ffe08a', steam: true }, about: 'Cooked at sixty degrees. Comes out one size smaller.' },
  pocket_mints:    { name: 'Pocket Mints', kind: 'food', price: 4, stamina: .2, look: { draw: 'sweet', main: '#b8f4ea', second: '#23a5b8' }, about: 'Washed twice. Still mints.' },
  lukewarm_coffee: { name: 'Lukewarm Can of Coffee', kind: 'drink', price: 10, stamina: .5, look: { draw: 'can', main: '#6a4028', second: '#23e5e8' }, about: 'The machine keeps it at exactly the wrong temperature.' },
  jackpot_drop:    { name: 'Machine Drops Two', kind: 'food', price: 21, heals: .8, look: { draw: 'bar', main: '#5a2f1a', second: '#ff2b84' }, about: 'You paid for one. Say nothing. Walk away naturally.' },
  starched_shake:  { name: 'Starched Milkshake', kind: 'drink', price: 17, stamina: .2, boost: { minutes: 10, stats: { constitution: 4 } }, look: { draw: 'glass', main: '#f4ecff', second: '#23e5e8' }, about: 'Stiffens the resolve. Also the arms. Sturdier for a while.' },
  spin_espresso:   { name: 'Espresso, 1,400 Spin', kind: 'drink', price: 20, stamina: 1, look: { draw: 'cup', main: '#2f1f3a', second: '#8a5a34', steam: true }, about: 'Fills your stamina to the top and rattles it.' },

  /* ---- Bay Nine ---- */
  old_sandwich:    { name: 'Yesterday’s Sandwich', kind: 'food', price: 6, heals: .25, look: { draw: 'sandwich', main: '#f0d8a0', second: '#7fbf4a', third: '#ff9ab0' }, about: 'It has a date on it. So did the coach.' },
  platform_pasty:  { name: 'Platform Pasty', kind: 'food', price: 11, heals: .4, look: { draw: 'pasty', main: '#d8954a', second: '#a8642a', steam: true }, about: 'The outside is warm. The middle is the surface of the sun.' },
  terminal_coffee: { name: 'Terminal Coffee', kind: 'drink', price: 10, stamina: .5, look: { draw: 'cup', main: '#3a5aa8', second: '#6a4028', steam: true }, about: 'Named after the building. Probably after the building.' },
  coat_sweet:      { name: 'Boiled Sweet from a Coat', kind: 'food', price: 3, heals: .1, look: { draw: 'sweet', main: '#ff6d1f', second: '#ffb71a' }, about: 'Some of the coat comes with it.' },
  all_day_breakfast: { name: 'All-Day Breakfast', kind: 'food', price: 20, heals: 1, hereOnly: true, look: { draw: 'fryup', main: '#ffffff', second: '#c8503a', third: '#ffb71a', steam: true }, about: 'It has been a very long day. Mends all of you.' },
  first_class_cake: { name: 'First Class Fruitcake', kind: 'food', price: 17, heals: .5, stamina: .2, look: { draw: 'cake', main: '#8a4a2a', second: '#fff2d2', third: '#d8433c' }, about: 'You may board before the others. There are no others.' },
  express_fizz:    { name: 'Express Fizz', kind: 'drink', price: 17, stamina: .2, boost: { minutes: 10, stats: { dexterity: 4 } }, look: { draw: 'can', main: '#ffb71a', second: '#3a5aa8' }, about: 'Doesn’t stop at all stations. More time to dodge for a while.' },

  /* ---- Shelter B ---- */
  no_questions_stew: { name: 'Stew, No Questions', kind: 'food', price: 11, heals: .55, hereOnly: true, look: { draw: 'bowl', main: '#a8643a', second: '#ff8a3c', third: '#7a8f4a', steam: true }, about: 'The pot has never been empty. Nobody has looked into why.' },
  tinned_peaches:  { name: 'Tinned Peaches', kind: 'food', price: 9, heals: .35, look: { draw: 'tin', main: '#ffb04a', second: '#d8433c' }, about: 'Eaten straight from the tin, looking at a wall. Bliss.' },
  egg_brick:       { name: 'Powdered Egg Brick', kind: 'food', price: 6, heals: .25, look: { draw: 'bar', main: '#ffe27a', second: '#7a8f4a' }, about: 'Add water. Or don’t. It won’t notice.' },
  barley_water:    { name: 'Barley Water, Vintage', kind: 'drink', price: 8, stamina: .4, look: { draw: 'bottle', main: '#e8d060', second: '#7a8f4a' }, about: 'A good year for barley. A bad one for everything else.' },
  shelter_cocoa:   { name: 'Shelter Cocoa', kind: 'drink', price: 7, heals: .1, stamina: .35, hereOnly: true, look: { draw: 'mug', main: '#7a8f4a', second: '#5a2f1a', steam: true }, about: 'Thick enough to stand a spoon in. The spoon is still there.' },
  tin_no_label:    { name: 'Tin with No Label', kind: 'food', price: 18, heals: .7, look: { draw: 'tin', main: '#c9d6e8', second: '#8f8198' }, about: 'Fruit, or dog food, or a much smaller tin. Very filling.' },
  iron_rations:    { name: 'Iron Rations', kind: 'food', price: 18, heals: .2, boost: { minutes: 10, stats: { constitution: 4 } }, look: { draw: 'tin', main: '#8a5a34', second: '#5c6a7a' }, about: 'Mostly iron. Harder to knock over for a while.' },
  morale_pudding:  { name: 'Morale Pudding', kind: 'food', price: 19, heals: .4, boost: { minutes: 10, stats: { charisma: 4 } }, hereOnly: true, look: { draw: 'cake', main: '#f6d860', second: '#ff2b84', third: '#d8433c' }, about: 'You’ll be delightful for ten minutes. People will notice.' },

  /* ---- Gutter Lanes ---- */
  structural_nachos: { name: 'Structural Nachos', kind: 'food', price: 9, heals: .45, hereOnly: true, look: { draw: 'nachos', main: '#ffb02a', second: '#ffe27a', third: '#d8433c' }, about: 'Take one out and the whole thing comes down.' },
  lane_dog:        { name: 'Lane Four Hot Dog', kind: 'food', price: 9, heals: .35, look: { draw: 'dog', main: '#e0a050', second: '#c8503a', third: '#ffd21a' }, about: 'Rolled the full length of the lane. Knocked nothing over.' },
  blue_slush:      { name: 'Blue', kind: 'drink', price: 9, stamina: .4, mana: .3, look: { draw: 'slush', main: '#23a5ff', second: '#ff2b84' }, about: 'That’s the flavour. Your brain will freeze, then tingle.' },
  popcorn:         { name: 'Popcorn, Some of It Popped', kind: 'food', price: 4, heals: .15, look: { draw: 'popcorn', main: '#fff2d2', second: '#ff2b84', third: '#ffe08a' }, about: 'A snack and a small percussion instrument.' },
  perfect_game:    { name: 'The Perfect Game', kind: 'food', price: 27, heals: 1, stamina: .5, hereOnly: true, look: { draw: 'bun', main: '#d88a3a', second: '#6a3a1a', third: '#7fbf4a' }, about: 'Twelve patties in a row. Mends all of you. Photographs well.' },
  strike_wings:    { name: 'Strike Wings', kind: 'food', price: 19, heals: .25, boost: { minutes: 10, stats: { strength: 4 } }, look: { draw: 'wings', main: '#e0502a', second: '#ffb71a' }, about: 'So hot the pins fell over. You’ll hit harder for a while.' },
  neon_float:      { name: 'Neon Float', kind: 'drink', price: 18, mana: .3, boost: { minutes: 10, stats: { intelligence: 4 } }, look: { draw: 'glass', main: '#a464ff', second: '#ecff2e' }, about: 'Glows. Then you glow. More mana for a while.' },

  /* ---- Careers Day ---- */
  school_dinner:   { name: 'School Dinner', kind: 'food', price: 9, heals: .5, hereOnly: true, look: { draw: 'fryup', main: '#fff2d2', second: '#c87a5a', third: '#ffb71a' }, about: 'It has set. That’s how you know it’s ready.' },
  buffet_roll:     { name: 'Buffet Sausage Roll', kind: 'food', price: 9, heals: .35, look: { draw: 'pasty', main: '#e0a855', second: '#c8503a' }, about: 'There were two hundred. Mr. Dibble says there were always one.' },
  little_milk:     { name: 'Little Carton of Milk', kind: 'drink', price: 7, heals: .15, stamina: .15, look: { draw: 'carton', main: '#fff2d2', second: '#23a5b8' }, about: 'Room temperature. The room is a school.' },
  interview_water: { name: 'Interview Water', kind: 'drink', price: 8, stamina: .4, look: { draw: 'cup', main: '#23e5e8', second: '#fff2d2' }, about: 'Free with every interview. This isn’t an interview.' },
  whole_buffet:    { name: 'The Whole Buffet', kind: 'food', price: 25, heals: 1, stamina: .3, hereOnly: true, look: { draw: 'plate', main: '#e0a855', second: '#ff2b84', third: '#ecff2e' }, about: 'Everything with a stick in it. Then the sticks. Mends all of you.' },
  brain_food:      { name: 'Brain Food', kind: 'food', price: 18, heals: .2, boost: { minutes: 10, stats: { intelligence: 4 } }, look: { draw: 'sandwich', main: '#d8a860', second: '#23a5b8', third: '#ff9ab0' }, about: 'It’s fish. It’s for your brain, not made of one. We checked.' },
  sports_squash:   { name: 'Sports Day Squash', kind: 'drink', price: 22, stamina: .6, boost: { minutes: 10, stats: { dexterity: 3 } }, look: { draw: 'cup', main: '#ff6d1f', second: '#ffb71a' }, about: 'One part orange, nine parts shouting. More time to dodge for a while.' },

  /* ---- Last Orders ---- */
  ploughmans:      { name: 'Ploughman’s, No Plough', kind: 'food', price: 10, heals: .5, hereOnly: true, look: { draw: 'fryup', main: '#ffe27a', second: '#a8643a', third: '#d8433c' }, about: 'Cheese, bread, an onion, and a long look out of the window.' },
  which_day_pie:   { name: 'Pie of the Day, Which Day', kind: 'food', price: 12, heals: .45, look: { draw: 'pasty', main: '#d8954a', second: '#8a5a34', steam: true }, about: 'We don’t say which day. We don’t say which pie.' },
  scratchings:     { name: 'Scratchings, Unspecified', kind: 'food', price: 5, heals: .2, look: { draw: 'bag', main: '#a83246', second: '#ffb71a' }, about: 'Something was scratched. This is what came off.' },
  dandelion_pint:  { name: 'Pint of Dandelion', kind: 'drink', price: 10, stamina: .5, look: { draw: 'glass', main: '#8a4a2a', second: '#ffb71a' }, about: 'Brown, fizzy, sensible. Puts the walk back in your legs.' },
  angry_ginger:    { name: 'Ginger Beer, Angry', kind: 'drink', price: 9, heals: .05, stamina: .4, look: { draw: 'bottle', main: '#2f6f4a', second: '#ffe08a' }, about: 'Kept in the cellar. It knows what it did.' },
  any_day_roast:   { name: 'Sunday Roast, Any Day', kind: 'food', price: 27, heals: 1, stamina: .5, hereOnly: true, look: { draw: 'plate', main: '#a8643a', second: '#3dbf6a', third: '#ffcf4a', steam: true }, about: 'Mends all of you, then sends you to sleep in a chair.' },
  bottled_courage: { name: 'Bottled Courage', kind: 'drink', price: 22, boost: { minutes: 10, stats: { strength: 5 } }, look: { draw: 'potion', main: '#ffb71a', second: '#fff2d2' }, about: 'It’s ginger. It’s all ginger. You’ll hit harder for a while anyway.' },
  quiz_platter:    { name: 'Quiz Night Platter', kind: 'food', price: 24, heals: .2, boost: { minutes: 10, stats: { intelligence: 3, charisma: 3 } }, hereOnly: true, look: { draw: 'nachos', main: '#e0a040', second: '#ffe27a', third: '#a83246' }, about: 'Sharing food. Nobody’s here to share it. Cleverer and nicer for a while.' },
};

/* ---------- 3. the menus ----------
   One per Safe Room, by its key in content/safe-rooms.js. A room without one still sells what's in
   `everywhere`.
   sells     what's always there, in this order, before the things sold everywhere
   specials  one of these a day, cheaper, the next one tomorrow. The same for every player
   counter   where today's food stands in the room: up to four [x, height, z]. See it in rooms.html
   lines     what the keeper says. Each list is picked from at random:
             hello   the first time you look at the menu     back    every time after that
             buy     you bought something to take away       eat     you ate or drank it here
             broke   you can't afford it                     full    you don't need it right now
             gone    today's special has run out */
export const EVERYWHERE = ['mug_of_tea', 'probably_toast', 'crawler_biscuit', 'flat_cola'];

export const MENUS = {
  fish_supper: {
    title: 'Frying tonight', sells: ['battered_thing', 'cone_of_chips', 'pickled_egg', 'vinegar_shandy'], specials: ['full_supper', 'hot_curry_sauce', 'fried_choc_bar'],
    counter: [[-2.35, 2.2, -4.4], [.45, 1.48, -4.3], [-3.15, 2.2, -4.4]],
    lines: {
      hello: ['Menu’s on the wall. Wall’s mostly gone, so I’ll just tell you.', 'Gold only, dear. I’ve had enough of buttons.'],
      back: ['The usual? You haven’t got a usual. Let’s get you a usual.', 'Back again. You’ve got thinner. Or I’ve got closer.', 'Fryer’s hot. I’m warm. You look peaky.'],
      buy: ['Mind the bottom of the bag. The bottom of the bag is optional.', 'Eat it while it’s hot. Or throw it at something.', 'There you go. I put a fork in. It’s a good fork.'],
      eat: ['That’s it. Get it down you.', 'Look at that, colour in your cheeks. It’s batter, but still.', 'Clean plate! I could cry. It’d help the chips.'],
      broke: ['That’s not enough, dear. Go and hit something with pockets.', 'I’d let you off, but then everyone would want letting off.'],
      full: ['You’re full to the brim. Come back when something’s bitten you.'],
      gone: ['All gone. You ate it. I watched.'],
    },
  },
  spin_cycle: {
    title: 'The machine provides', sells: ['one_flavour_crisps', 'rinse_noodles', 'pocket_mints', 'lukewarm_coffee'], specials: ['jackpot_drop', 'starched_shake', 'spin_espresso'],
    counter: [[2.24, .98, -2.7], [3.56, .98, -2.7]],
    lines: {
      hello: ['It takes gold now. I had a word with it. The word was “please”.', 'The machine’s honest. It’s the only one of us that is.'],
      back: ['The machine asked about you.', 'I found a coin in the lint. It was yours. I’ve spent it.', 'Hungry again? It’s all that not dying.'],
      buy: ['Bottom slot. Mind your fingers, it’s fond of fingers.', 'Clunk. I love that noise.', 'Keep the wrapper. It’s the good part.'],
      eat: ['Crumbs in the tray, please. The machines talk.', 'Better? You’ve stopped rattling.', 'That’ll come out in the wash. I mean it. Come back.'],
      broke: ['It spat your money out. It only does that when there isn’t enough.', 'Try behind the machines. No, further. No, not there.'],
      full: ['Any more and you’ll need the big drum.'],
      gone: ['It says “sold out”. It’s never said that before. Well done.'],
    },
  },
  bay_nine: {
    title: 'Refreshments, delayed', sells: ['platform_pasty', 'old_sandwich', 'coat_sweet', 'terminal_coffee'], specials: ['all_day_breakfast', 'first_class_cake', 'express_fizz'],
    counter: [[-3.15, 1.26, -4.35], [-1.4, 1.26, -4.35]],
    lines: {
      hello: ['The buffet is now open. It’s been about to be open for some time.', 'We accept gold, and complaints in writing.'],
      back: ['Welcome back. Your coach is not here. Your pasty is.', 'Ah. A returning passenger. That’s a first for this station.', 'The nine-fifteen sends its regards.'],
      buy: ['Please retain your receipt. It’s the only thing here that’s on time.', 'Thank you for snacking with us.', 'Do not open the pasty near your face.'],
      eat: ['Please take your rubbish with you. We’ve nowhere to send it.', 'A satisfied customer. I’ll need you to sign something.', 'Seat, table, food. This is what they took from us.'],
      broke: ['Insufficient fare. I’m sorry. I don’t make the rules. I do, actually.', 'There’s a form for hardship. It costs gold.'],
      full: ['You appear to be at capacity.'],
      gone: ['That service has been withdrawn until tomorrow.'],
    },
  },
  shelter_b: {
    title: 'What’s in the pot', sells: ['no_questions_stew', 'tinned_peaches', 'egg_brick', 'shelter_cocoa', 'barley_water'], specials: ['morale_pudding', 'tin_no_label', 'iron_rations'],
    counter: [[.48, .78, -3.2], [1.52, .78, -3.2]],
    lines: {
      hello: ['You’ll eat something. That wasn’t a question.', 'I charge because it makes people finish their plate.'],
      back: ['There you are. I’d put you down as missing. I’ve rubbed it out.', 'Same bowl as last time. I kept it for you. I didn’t wash it.', 'You’re late for lunch. Everyone is. It’s fine.'],
      buy: ['Take a spoon. Bring back the spoon.', 'That’ll keep till the next war. It kept since the last one.', 'One in the hand, one in the bag. Sensible.'],
      eat: ['Good. Now you can go back out and be foolish on a full stomach.', 'See? It didn’t need questions.', 'I like a person who eats. It’s how you tell.'],
      broke: ['No gold, no stew. Rats have gold. I don’t know why. Go and ask them.', 'I’ve a ledger, love, and you’re not going in it.'],
      full: ['You’ve had enough. I know enough when I see it.'],
      gone: ['That’s the ration. Tomorrow’s is tomorrow’s.'],
    },
  },
  gutter_lanes: {
    title: 'Snack bar, lane closed', sells: ['structural_nachos', 'lane_dog', 'popcorn', 'blue_slush'], specials: ['perfect_game', 'strike_wings', 'neon_float'],
    counter: [[2.66, .98, -1.95], [3.94, .98, -1.95]],
    lines: {
      hello: ['No food on the lanes. No lanes in the food. We’ve had both.', 'Everything’s hot, sticky, or blue.'],
      back: ['Back for more? Shoes first. Kidding. Gold first.', 'I saved you the good stool. The good stool’s gone now.', 'You bowl like you eat. That’s neither good nor bad.'],
      buy: ['Napkins are extra. Napkins are a myth.', 'Wipe your hands before you touch the ball. Or a sword.', 'Strike! Sorry. Habit. Enjoy.'],
      eat: ['Whoa. You’re meant to chew.', 'That’s a clean frame.', 'I’ve seen that take a grown man an hour.'],
      broke: ['That’s a gutter ball, money-wise.', 'Short by a bit. The rats out there tip well, if you hit them.'],
      full: ['You couldn’t fit a peanut in there.'],
      gone: ['We’re out. You were there. You were why.'],
    },
  },
  careers_day: {
    title: 'The buffet, what’s left', sells: ['school_dinner', 'buffet_roll', 'little_milk', 'interview_water'], specials: ['brain_food', 'sports_squash', 'whole_buffet'],
    counter: [[-1.52, .98, -3.58], [-.1, .98, -3.58]],
    lines: {
      hello: ['It was free on the day. The day’s gone, so now it’s gold.', 'One tray each. All right, as many trays as you like. Who’s counting?'],
      back: ['Back for seconds? There’s only ever been seconds.', 'You again. Good. The trays get lonely.', 'Hands washed? Claws, then?'],
      buy: ['Don’t run with that. I’ve just mopped.', 'Napkin. Take the napkin. It’s the last napkin.', 'Put that on your application form.'],
      eat: ['Tray goes back on the pile when you’re done.', 'That’s the first clean plate since the spring term.', 'You’ve got something on your chin. It’s the future.'],
      broke: ['Have you got dinner money? No? Did a goblin take it?', 'Come back with gold and a note from home.'],
      full: ['You’ve had your dinner. Leave some for the governors.'],
      gone: ['Kitchen’s closed on that one till tomorrow.'],
    },
  },
  last_orders: {
    title: 'On the board', sells: ['ploughmans', 'which_day_pie', 'scratchings', 'dandelion_pint', 'angry_ginger'], specials: ['any_day_roast', 'bottled_courage', 'quiz_platter'],
    counter: [[-2.25, 2.2, -4.6], [.55, 1.48, -4.5], [-3.05, 2.2, -4.6]],
    lines: {
      hello: ['Last orders! It’s always last orders. Take your time.', 'Kitchen’s open. Kitchen’s me, but behind a door.'],
      back: ['The usual? I’ve decided what your usual is. You’ll like it.', 'Look what the city dragged in. Sit, sit.', 'Your stool’s still warm. I didn’t ask whose.'],
      buy: ['Bring the glass back. They never bring the glass back.', 'Careful with that. It’s older than the building.', 'I’ve wrapped it. It was looking at me.'],
      eat: ['There’s nothing wrong with you a gravy can’t reach.', 'That’s it. Elbows on the table, I don’t mind.', 'Quiet, isn’t it? That’s the food working.'],
      broke: ['I’d start you a slate, but the last slate walked off.', 'No gold, no gravy. It’s on a sign somewhere.'],
      full: ['You couldn’t manage another crumb, my love.'],
      gone: ['That’s off. Everything’s off eventually. Try tomorrow.'],
    },
  },
};

/* a room nobody has written lines for yet */
export const PLAIN_LINES = {
  hello: ['Hungry? You look hungry. Everyone looks hungry.'], back: ['Back again. Good. Sit. Eat.'], buy: ['Mind how you go.'], eat: ['There. Better.'],
  broke: ['Not enough gold for that one.'], full: ['You don’t need that right now.'], gone: ['Sold out until tomorrow.'],
};
export default { RULES, ITEMS, EVERYWHERE, MENUS, PLAIN_LINES };
