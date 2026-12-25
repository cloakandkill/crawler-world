/* =====================================================================
   GAME GUIDES AND THEIR LESSONS               guide: docs/ADD-A-GUIDE.md
   A guide is somebody who knows the dungeon and is paid (badly) to explain
   it. They meet you in a tutorial hall on their `floor` and teach by having
   you do things. The Showrunner heckles; the guide teaches.
   Tapping the guide's hall, or "Ask" in the menu or a Safe Room, brings
   any lesson back.

   lessons, played in order. Each has steps:
     say     what the guide says (keep it under 25 words)
     goal    the short to-do line while the step waits
     do      something to set up first:
               { spawn: 'grout_rat', level: 1 }   a monster next to you
               { give: ['adventurer', 'bronze'] } a Loot Box
               { point: 'safeRoom' }              the arrow points there
     glow    a button to light up: 'bag', 'boxes', 'viewers', 'menu', 'goal'
     until   the event that finishes the step (docs/EVENTS.md); without it,
             a tap on Next does
     if      facts the event must have, as in achievements
     already 'gear' or 'box': skip the step if you've done it before
   ===================================================================== */
export default {
  maude: {
    name: 'Maude Haltwhistle', short: 'Maude', role: 'Game guide, Floor 1', model: 'maude', floor: 1,
    colours: { body_c: '#7fae6a', belly: '#e8e2a8', accent: '#ff6d1f', extra: '#ecff2e', eye: '#3a2a1a' },
    about: 'Ran a school crossing for forty years. Entered the dungeon in its ninth season, at a walk. Still here. Most of the runners aren’t.',
    hall: { model: 'tutorial_hall', name: 'Maude’s Crossing' },
    heckle: 'This is your game guide. She’s a tortoise. We asked for a dragon.',      // the Showrunner, when you first meet
    inRoom: 'She’s in the corner with a flask',                                       // the small line in Safe Rooms
    hello: 'Stop there, love. Look left, look right, look at me. I’m Maude. I get people across. You’re people.',
    bye: 'That’s all the crossing I can do for you. The rest is feet. Come back if you get stuck, I don’t go far.',
    skip: 'Oh, you know it all already? Good. Saves my knees.',
    lessons: [
      { id: 'fighting', name: 'Fighting', about: 'Hit it when the ring closes. Dodge the same way.', steps: [
        { say: 'First thing. Monsters. I’ve had a word with this rat and he’s agreed to go easy. Tap him.', goal: 'Tap the practice rat', do: { spawn: 'grout_rat', level: 1, easy: true }, until: 'fight.started' },
        { say: 'Pick a move, then tap as the ring closes. When he swings, tap again to get out of the road.', goal: 'Beat the practice rat', until: 'fight.won', inFight: true },
        { say: 'Very nice. He says no hard feelings. He says it from quite far away.' },
      ] },
      { id: 'boxes', name: 'Achievements and Loot Boxes', about: 'Do something worth watching, get a box.', steps: [
        { say: 'You did a thing, and the show noticed. That’s an achievement, and achievements pay in boxes. Open yours.', goal: 'Open your Loot Box', glow: 'boxes', until: 'loot.opened', already: 'box' },
      ] },
      { id: 'gear', name: 'Gear', about: 'Wear it. A weapon in the bag is just luggage.', steps: [
        { say: 'Don’t carry it, wear it. Open your bag and put something on.', goal: 'Put on something from your bag', glow: 'bag', until: 'gear.equipped', already: 'gear' },
        { say: 'Lovely. Bronze, Silver, Gold and up: the shinier the metal, the harder it works.' },
      ] },
      { id: 'viewers', name: 'Viewer Count', about: 'Close calls and big swings bring viewers. Viewers bring Patron Boxes.', steps: [
        { say: 'See that number up there? Folk watching. They like nerve: close shaves, big monsters, bare hands. Enough of them, and somebody rich sends a Patron Box.', glow: 'viewers' },
      ] },
      { id: 'safe_rooms', name: 'Safe Rooms', about: 'Nothing bites in there. Rest, snack, ask me things.', steps: [
        { say: 'Doors like that one are Safe Rooms. Nothing bites inside. Get near it and tap it, and have a sit down.', goal: 'Visit a Safe Room', do: { point: 'safeRoom' }, until: 'saferoom.entered' },
      ] },
      { id: 'stairs', name: 'The timer and the Stairwell', about: 'Seven days of playing to find the stairs. Someone owns them.', steps: [
        { say: 'You’ve seven days on this floor, and only days you play count. Find the Stairwell before then. The arrow knows the way.', glow: 'goal' },
        { say: 'There’s a man at the stairs who thinks he owns them. Be level three before you argue. And watch the real road, not just this one.' },
      ] },
    ],
  },
};
