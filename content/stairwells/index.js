/* =====================================================================
   STAIRWELLS AND SAFE ROOMS: where they are.   guide: docs/STAIRWELLS.md
   Every Stairwell in America is a line in a file next to this one: 01.js
   holds the ways down from Floor 1, 02.js from Floor 2, and so on to 18.js.
   They never move, and everybody has the same ones.
   ===================================================================== */
export default {
  floors: 18,                   // how many of those files there are
  roomMetres: 160,              // the model stands within this of the point on the list, wherever there's room for it (further only when there's none)
  nearest: 3,                   // the Map always marks this many, however far they are

  /* walking there by tapping: tap the to-do line at the top, and your hero keeps going until something happens */
  trek: { hopMetres: 280, stuckAfter: 3 },    // how far at a time, and how many tries without getting closer before giving up

  /* outside America, and in the made-up test towns, nobody chose places by hand. There every square of the world has one Stairwell,
     always in the same spot. `farKm`: this far from any Stairwell on Floor 1 counts as outside (it grows as they get rarer) */
  elsewhere: {
    farKm: 200, everyMetres: 6000, testTownMetres: 620,
    /* just over the border, where the nearest one on the list would be across it: [south, west, north, east] */
    abroad: [[49.4, -128, 72, -52], [49.01, -124.7, 60, -95.2], [42.95, -81.6, 45.2, -79.15], [43.9, -79.2, 46.5, -76.6], [45.03, -76.6, 47.6, -71.6], [46.7, -84.2, 49.5, -76], [44, -66.9, 49.5, -52], [14, -118, 25.8, -97], [25.8, -115, 31.2, -106.7], [25.8, -106.7, 28.8, -103.4], [25.8, -103.4, 27.2, -99.9]],
  },

  /* Safe Rooms place themselves: every square of a floor (`safeRooms.everyMetres` in its file) has one, in the same spot for everybody,
     and every floor has its own. To change one for everybody:
       add   { floor: 1, at: [40.7305, -73.9973], room: 'fish_supper' }     one more. `room` (content/safe-rooms.js) may be left out
       skip  { floor: 1, at: [40.7305, -73.9973], metres: 60 }            none within this many metres
     Public places only, and never anybody's home: this file is public. */
  safeRooms: {
    add: [],
    skip: [],
  },

  words: {
    trek: 'On your way to {name}. Tap anywhere to stop',
    stuck: 'Something’s in the way. Go round it, then tap the arrow again',
    map: 'Everybody’s Stairwell. It’s always here.',
  },
};
