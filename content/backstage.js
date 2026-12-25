/* =====================================================================
   BACKSTAGE: the way from one Safe Room to another, to your party
   ---------------------------------------------------------------------
   Every Safe Room has a curtain marked BACKSTAGE. Behind it run the
   show's own corridors. Pick a party member and you come out in the
   Safe Room nearest them, then walk to them by tapping.
   How it works and what it shares: docs/PARTY-TELEPORT.md
   Who may be visited, and for how long a door stays open: `party.come`
   in content/social.js. Where the curtain stands: `use: 'backstage'` in
   each room in content/safe-rooms.js.
   ===================================================================== */
export default {
  on: true,                     // false = the curtains stay, but nobody goes through
  otherFloors: 'cleared',       // 'cleared' = you can visit somebody on a floor you've already finished · 'same' = only on your own floor. Never deeper than you've been
  hours: 8,                     // a visit ends by itself after this long: next time you open the game you're home again
  sceneSeconds: 3.4,            // the walk through the corridor. A tap skips it

  label: 'Backstage',           // over the curtain
  homeButton: 'Go home',        // on the map while you're away

  /* {name} = the party member, {room} = the Safe Room, {n} = a floor number */
  words: {
    title: 'Backstage',
    about: 'Staff only. You’re staff now. Pick somebody in your party and come out in the Safe Room nearest them.',
    go: 'Go', on: 'Level {level} · Floor {floor}',
    noParty: 'These corridors are for parties. Start one, or join one, and everybody in it turns up here.',
    noPartyButton: 'My party', offline: 'You need to be signed in and online for this. It’s in the Menu, under Account.',
    shut: 'Not playing right now, or not letting anyone come', noroom: 'No Safe Room near them yet', visiting: 'Out visiting {at}',
    deeper: 'On Floor {n}. You have to get there on your own feet first', otherFloor: 'On Floor {n}. You can only meet on the same floor',
    visitFloor: 'You’ll be on Floor {n} while you’re there. Yours waits for you, exactly as you left it.',
    seen: 'While you’re away, your party sees your hero there, moving, and you walk by tapping. Your own steps don’t count until you’re home.',
    gone: '{name} just went off the air, so that door is shut.',
    home: 'Go home', homeNote: 'Back to where you really are', away: 'You’re visiting {name}',
    homeAsk: 'Go home?', homeText: 'Back to where you really are. You can come here again through any Safe Room, as long as {name} is playing.', homeStay: 'Stay a bit',
    arrived: '{name} is near this Safe Room. Step outside and tap your way over',
    hunted: 'Not with that behind you. Lose it, or step into a Safe Room',
    still: 'You’re still visiting {name}. “Go home” takes you back', over: 'The visit is over, so you’re back home.', back: 'Home again', stairs: 'You’re only visiting. Take the stairs on your own floor',
    noMap: 'The map here didn’t load. Check your connection, or go home.',
  },

  /* the scene: painted on the doors you run past, and what's said on the way (one of each is picked) */
  doors: ['WARDROBE', 'SMOKE MACHINES', 'SPARE LLAMA', 'APPLAUSE', 'DO NOT', 'CATERING', 'LOST CRAWLERS', 'STAIRS (FAKE)', 'TEETH', 'QUIET PLEASE', 'WIGS', 'THE OTHER RAT'],
  going: ['Left at the smoke machines. Don’t feed the smoke machines.', 'Nobody saw you. Eleven million people saw you.', 'Mind the cables. One of them isn’t a cable.', 'Walk like you work here.', 'If anyone asks, you’re carrying a sandwich.'],
  returning: ['And cut to: somebody’s own street.', 'Home, by way of the bins.', 'The way back is shorter. It’s all downhill. That’s worrying, for a corridor.'],
};
