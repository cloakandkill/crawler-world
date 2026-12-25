/* =====================================================================
   REAL STREETS COME FIRST
   With GPS on, somebody is really walking there. These limits are here and not in content/ on purpose:
   content/stealth.js (`street`) can only make them gentler.
     speed, ofYours  whatever is after you is always slower than a stroll (metres a second), and always slower than
                     you, at any pace: nobody is ever caught from behind, so there is nothing to run from
     hideSeconds     stand still this long and it has lost you. It stops as soon as you stop
     most            how many can be after you at once
   Also, in js/aggro.js: how fast or far you walk is never looked at, monsters that run away stay where they are instead
   (nothing to run after), nobody pounces or follows you out of a fight, and above the vehicle speed everything stops.
   Anything new that comes towards a player must respect STREET.speed when ME.mode is 'gps'.
   ===================================================================== */
export const STREET = Object.freeze({ speed: 1, ofYours: .7, hideSeconds: 6, most: 2 });
