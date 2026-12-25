/* =====================================================================
   THE OPENING: the world goes flat.           guide: docs/CHANGE-THE-OPENING.md
   A list of steps, played from top to bottom. Change the lines, the
   seconds or the order, then watch it again from Settings > Replay the
   opening (a replay changes nothing in your save).

   do: 'say'           a line from the Showrunner, for `seconds`
       'look'          move the camera: tilt (0 = along the street, 1.3 = from
                       above), zoom, turn (how far round, in turns), seconds
       'shake'         the ground trembles: seconds, strong (0 to 1)
       'flatten'       the wave: seconds, fromMetres (where it starts),
                       heave (how high it lifts a house before the slam)
       'sky'           fade the sky to a look (content/looks.js): to, seconds
       'openEntrance'  the hole opens, between these metres from you on a safe
                       spot; if there is none, `elseBeside` metres from you
       'teach'         a hint that stays until something happens:
                       what 'walk' until 'near_entrance' · what 'enter' until 'entered'
       'wait'          seconds
   with: true          plays together with the step after it
   ===================================================================== */
export default {
  skippable: true,
  onlyStandingStill: true,          // with live GPS it waits until you have stopped walking
  waitForMapSeconds: 20,            // a slow map: start anyway after this long
  steps: [
    { do: 'look', tilt: .62, zoom: 21, turn: 0, seconds: .1 },
    { do: 'look', tilt: .46, zoom: 19, turn: .02, seconds: 7, with: true },
    { do: 'say', line: 'Nice street. Really. Take a good look at it.', seconds: 4.2 },
    { do: 'say', line: 'We’ve bought the rights to your planet. There was paperwork. It was in a drawer on Neptune.', seconds: 5.2 },
    { do: 'shake', seconds: 2.6, strong: .35, with: true },
    { do: 'look', tilt: .3, zoom: 23, turn: .03, seconds: 2.4 },
    { do: 'say', line: 'You may want to step away from the architecture.', seconds: 2.8, with: true },
    { do: 'sky', to: 'collapse', seconds: 6, with: true },
    { do: 'look', tilt: .4, zoom: 31, turn: -.03, seconds: 7.5, with: true },
    { do: 'flatten', seconds: 7.5, fromMetres: 520, heave: 1.1 },
    { do: 'look', tilt: .8, zoom: 23, turn: .12, seconds: 2.5, with: true },
    { do: 'wait', seconds: 1.4 },
    { do: 'say', line: 'There. Much more open-plan.', seconds: 3.2 },
    { do: 'say', line: 'Everything with a roof is now part of the set. You, on the other hand, are part of the cast. Welcome to Crawler World!', seconds: 5.6 },
    { do: 'openEntrance', metres: [60, 200], elseBeside: 15, seconds: 3.4 },
    { do: 'teach', what: 'walk', line: 'See the hole with the lovely sign? Walk towards it.', until: 'near_entrance' },
    { do: 'teach', what: 'enter', line: 'Down you go. Mind the everything.', until: 'entered' },
  ],
  calm: { shake: false, flatten: 'fade', fadeSeconds: 5 },   // phones set to less motion: no shaking, the houses sink gently
};
