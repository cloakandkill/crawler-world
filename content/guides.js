/* =====================================================================
   GAME GUIDES AND THEIR LESSONS               guide: docs/ADD-A-GUIDE.md
   A guide is somebody who knows the dungeon and is paid (badly) to explain
   it. They live in the Safe Rooms of their `floor` and teach by having you
   do things. The Showrunner heckles; the guide teaches. Tap the guide any
   time to have a lesson again.

   lessons, played in order. Each has steps:
     say     what the guide says (keep it under 30 words)
     goal    the short to-do line while the step waits
     point   what the arrow in the room points at: rest, keeper, boxes,
             bag, board, screens, exit
     glow    a button to light up: 'bag', 'boxes', 'viewers', 'menu', 'goal',
             'stats' (your level)
     do      something to set up first:
               { spawn: 'grout_rat', level: 1 }   a monster outside the door
               { give: ['adventurer', 'bronze'] } a Loot Box
     outside true: you do this one out on the street
     until   the event that finishes the step (docs/EVENTS.md); without it,
             a tap on Next does
     if      facts the event must have, as in achievements
     already 'gear', 'box', 'points', 'visible', 'species' or 'class': skip it if that's done or answered
     screen  opens a whole screen, 'species' or 'class'; button = its button
     choose  a question with buttons. The answer is kept in the settings
   needs     on a lesson: wait until the game has it ('players' = other
             players are live, 'points' = there are stat points to spend) · must: skipping the rest doesn't skip this
   ===================================================================== */
export default {
  maude: {
    name: 'Maude Haltwhistle', short: 'Maude', role: 'Game guide, Floor 1', model: 'maude', floor: 1,
    colours: { body_c: '#7fae6a', belly: '#e8e2a8', accent: '#ff6d1f', extra: '#ecff2e', eye: '#3a2a1a' },
    about: 'Ran a school crossing for forty years. Entered the dungeon in its ninth season, at a walk. Still here. Most of the runners aren’t.',
    heckle: 'This is your game guide. She’s a tortoise. We asked for a dragon.',      // the Showrunner, when you first meet
    hello: 'In or out, love, you’re letting the rats in. That’s it. I’m Maude. I get people across. You’re people.',
    bye: 'That’s all the crossing I can do for you. The rest is feet. You’ll find me in any Safe Room on this floor. I get about. Slowly.',
    skip: 'Oh, you know it all already? Good. Saves my knees.',
    lessons: [
      { id: 'safe_rooms', name: 'Safe Rooms', about: 'Nothing bites in here. Rest, eat, open boxes, ask me things.', steps: [
        { say: 'This is a Safe Room. Nothing bites in here, that’s the law. Have a sit down and you’ll be good as new.', goal: 'Rest for a moment', point: 'rest', until: 'room.rested' },
        { say: 'That yellow bar’s your stamina. Fighting and tapping about use it up. Run dry and you can’t dodge, so come and sit. Patching you up’s only every half hour.' },
        { say: 'The hairy one runs the place. They’re hobs. Say hello: there’s a free drink once a day, and hot food for gold.', goal: 'Say hello to the hob', point: 'keeper', until: 'keeper.met' },
      ] },
      { id: 'others', name: 'Other players', about: 'Real people, same map. You decide if they see you.', needs: 'players', must: true, steps: [
        { say: 'Now, what this is. The map is the real world. Walk for real and you move down here. And you’re not the only one: other players share these streets.', already: 'visible' },
        { say: 'Want them to see you? Only while you’re online and playing. Friends see exactly where you are, others roughly. Nobody sees you till you say so.', already: 'visible',
          choose: { set: 'visible', options: [['Let people see me', true], ['Keep me hidden', false]], after: { true: 'Then you’re on the map. Change your mind any time, it’s in the Menu.', false: 'Hidden it is. Nobody sees you. Change your mind any time, it’s in the Menu.' } } },
      ] },
      { id: 'fighting', name: 'Fighting', about: 'Hit when the ring closes. Dodge every strike, and mind the fakes.', steps: [
        { say: 'Fighting’s banned in here, so I’ve got a rat waiting outside. He’s agreed to go easy. Pop out and tap him.', goal: 'Go out and tap the practice rat', outside: true, do: { spawn: 'grout_rat', level: 1, easy: true }, until: 'fight.started' },
        { say: 'Pick a move, then tap as the ring closes. When he swings, tap again to get out of the road.', goal: 'Beat the practice rat', until: 'fight.won', inFight: true },
        { say: 'Very nice. He says no hard feelings. The nasty ones swing twice, so dodge twice, and some only pretend to swing. Wait for it.' },
      ] },
      { id: 'boxes', name: 'Achievements and Loot Boxes', about: 'Do something worth watching, get a box. Open it on the bench.', steps: [
        { say: 'You did a thing, and the show noticed. That’s an achievement, and achievements pay in boxes. They only open in a Safe Room, on that bench.', goal: 'Open your Loot Box on the bench', point: 'boxes', until: 'loot.opened', already: 'box' },
      ] },
      { id: 'gear', name: 'Gear', about: 'Wear it. A weapon in the bag is just luggage.', steps: [
        { say: 'Don’t carry it, wear it. Open your bag and put something on.', goal: 'Put on something from your bag', glow: 'bag', until: 'gear.equipped', already: 'gear' },
        { say: 'Lovely. Bronze, Silver, Gold and up: the shinier the metal, the harder it works.' },
      ] },
      { id: 'stats', name: 'Stats and points', about: 'Three points a level. Put them where you like.', needs: 'points', steps: [
        { say: 'You’ve gone up a level, so you’ve points to spend. Tap your number, top left. Put them anywhere. It’s your body, love.', goal: 'Tap your level and spend your points', glow: 'stats', until: 'stats.spent', already: 'points' },
      ] },
      { id: 'viewers', name: 'Viewer Count', about: 'Close calls and big swings bring viewers. Viewers bring Patron Boxes.', steps: [
        { say: 'See that number up there? Folk watching. They like nerve: close shaves, big monsters, bare hands. Enough of them, and somebody rich sends a Patron Box.', glow: 'viewers' },
      ] },
      { id: 'stairs', name: 'The timer and the Stairwell', about: 'Seven days of playing to find the stairs. Someone owns them.', steps: [
        { say: 'You’ve seven days on this floor, and only days you play count. The Stairwell’s the way down. The arrow knows where it is.', glow: 'goal' },
        { say: 'But don’t dash off, love. Every day here brings a bigger crowd, better boxes and something new. Tap the day, top left, and see.', glow: 'day' },
        { say: 'Whoever’s sitting on the stairs thinks they own them. Be level three before you argue. And watch the real road, not just this one.' },
      ] },
    ],
  },
  norman: {
    name: 'Norman Delve', short: 'Norman', role: 'Game guide, Floor 2', model: 'norman', floor: 2,
    colours: { body_c: '#5a4a5e', belly: '#8a7488', accent: '#ff6d1f', extra: '#ecff2e', eye: '#1a1216' },
    about: 'Mapped the city’s drains for thirty years. Knows every tunnel by smell. Would rather not say which smell.',
    heckle: 'That’s Norman. He’s a mole. He’s been working in the dark so long he thinks we’re on the radio.',
    hello: 'Who’s that? Come into the light. Not that light, that’s mine. Norman. I do the maps. You’ll be wanting one.',
    bye: 'That’s your lot. Mind your head, mind your feet, and mind whatever that squeaking is. I’m in any Safe Room down here.',
    skip: 'Suit yourself. Everyone says they know the way. I’ve got a drawer full of their hats.',
    lessons: [
      { id: 'dark', name: 'The dark', about: 'Tighter corridors, harder monsters, walls that keep quiet.', steps: [
        { say: 'It’s narrower down here, and darker. Walls won’t hurt you on this floor. They’re only disappointed.' },
        { say: 'Things here are quicker than upstairs, and they fake more. Watch the ring, not the face. The face is lying.' },
      ] },
      { id: 'roamers', name: 'Bosses that walk', about: 'Not everything waits for you on a corner.', steps: [
        { say: 'Most bosses keep to a corner. Not Biscuit. He’s a gerbil, he’s in a wheel, and he does laps of the whole district.' },
        { say: 'Get close and he’ll come to you. Not ready? Stand still a bit. He gets bored and rolls off.' },
        { say: 'And if the number over something starts with a nine, go round. I’ve surveyed that one. It’s mostly teeth and grievances.' },
      ] },
      { id: 'dead_end', name: 'The way down', about: 'There’s a wall on the stairs. It has opinions.', steps: [
        { say: 'You’ve eight days down here. The Stairwells are on my map, but there’s a wall sitting on them. The Dead End. It moves.', glow: 'goal' },
        { say: 'It’s level thirteen. I’d want to be eleven, with something heavy. Or something that goes bang. I never said that.' },
        { say: 'No hurry, though. The good stuff turns up late, same as the buses. Tap the day, top left. It’s all written down.', glow: 'day' },
      ] },
    ],
  },
  constance: {
    name: 'Constance Billington', short: 'Constance', role: 'Game guide and careers adviser, Floor 3', model: 'constance', floor: 3,
    colours: { body_c: '#fff2e6', belly: '#ffffff', accent: '#ff2b84', extra: '#ffb02a', eye: '#2a1a30' },
    about: 'Careers adviser at three schools, all of them now holes. Keeps everybody’s file in her beak. Has never lost one. Has swallowed two.',
    heckle: 'A pelican with a clipboard! Sit up straight. She’s about to decide who you are.',
    hello: 'Ah! There you are. I’ve got your file. It was in here somewhere. Sit, sit. Constance Billington. We need to talk about your future.',
    bye: 'Marvellous. I’ll put that in the beak. Do come back if it isn’t working out. You’d be amazed how many people panic about being a sofa.',
    skip: 'Oh, very independent. I’ll write that down. Under “attitude”.',
    lessons: [
      { id: 'species', name: 'What you are', about: 'Your species. Have another look while you’re on this floor.', must: true, steps: [
        { say: 'First things first: what are you? Human’s fine. Human’s always fine. But I’ve watched your two floors, and I’ve got ideas.', goal: 'Choose your species', screen: 'species', button: 'Show me', until: 'species.chosen', already: 'species' },
      ] },
      { id: 'class', name: 'What you do', about: 'Your class: one new power, and weapons it’s good with.', must: true, steps: [
        { say: 'Suits you. Now, what do you do all day? Hitting things isn’t an answer. It’s a department. Let’s find your job in it.', goal: 'Choose your class', screen: 'class', button: 'Go on then', until: 'class.chosen', already: 'class' },
      ] },
      { id: 'settlements', name: 'Settlements', about: 'Lamps in a ring mean nothing bites.', steps: [
        { say: 'People still live up here. Look for a gate with bunting and a ring of lamps. Inside the lamps, nothing hunts you.', glow: 'goal' },
        { say: 'There’s a pub in every one. There’s also a guard. He’s level seventy-five and very bored. Do not be interesting near him.' },
      ] },
    ],
  },
};
