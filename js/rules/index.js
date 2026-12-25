/* =====================================================================
   RULE BLOCKS: what makes a floor different.       guide: docs/ADD-A-FLOOR.md
   A floor lists blocks in `rules: [{ use: 'maze', ... }]`. Each block is an
   object with any of six hooks (g = the game, o = its settings in the floor
   file):
     start(g, o)          the floor begins
     tick(g, o)           once a second
     event(g, o, name, facts)   anything happened
     draw(g, o, dt)       every frame
     places(g, o, put)    put doors or gates of your own on the map
     end(g, o)            the floor is left
   A new block: write it in js/rules, add it to this list, use its name.
   ===================================================================== */
import maze from './maze.js'; import scene from './scene.js'; import bosses from './bosses.js'; import roamers from './roamers.js'; import settlements from './settlements.js';
export const RULES = { maze, scene, bosses, roamers, settlements };
