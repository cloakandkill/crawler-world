/* =====================================================================
   THE FIGHT SCREEN: what's at the bottom and how big it is.
                                            guide: docs/FIGHT-SCREEN.md
   Look at your changes in fight.html, at any screen size.

   buttons   the small row under your attacks, left to right. Move the lines
             to change the order, take one out to hide it.
               does   'run' leaves the fight · 'magic' lists your spells ·
                      'bag' lists the food and drinks that help in a fight
               name   the word on it · icon  a picture from js/ui/icons.js
   sizes     in pixels. Nothing you tap should be under 44
   camera    how the picture makes room for all this
   words     {n} is a number, {turns} becomes "1 turn" or "3 turns"
   ===================================================================== */
export default {
  buttons: [
    { does: 'run', name: 'Run', icon: 'run' },
    { does: 'magic', name: 'Magic', icon: 'spark' },
    { does: 'bag', name: 'Bag', icon: 'bag' },
  ],

  sizes: {
    button: 46,               // the small row
    attack: 58,               // an attack
    attackShort: 48,          // an attack on a short phone
    shortPhone: 700,          // a screen lower than this counts as short
    twoColumnsFrom: 4,        // with this many attacks a short phone shows them side by side
    line: 54,                 // one spell or snack in a list
    lines: 3.4,               // how many lines you see before you scroll. The part of a line shows that there's more
  },

  run: { poorBelow: .45 },    // a chance under this shows in red

  camera: {
    gap: 10,                  // free space between the hero's shoes and your health bar
    widest: 1.45,             // how much the camera may zoom out to fit a tall monster and your shoes on a short phone
  },

  words: {
    back: 'Back',
    mana: '{n} mana',
    left: '×{n}',
    rests: 'then rests {turns}',
    turn: '1 turn', turns: '{n} turns',
    /* why you can't use something now */
    ready: 'Ready in {turns}',
    noMana: 'You have {n} mana',
    full: 'You’re at full health',
    noNeed: 'You don’t need it now',
    /* nothing to show */
    noMagic: 'No spells yet. Put points in Intelligence and they come to you.',
    noBag: 'Nothing to eat or drink. Safe Room keepers sell both.',
  },
};
