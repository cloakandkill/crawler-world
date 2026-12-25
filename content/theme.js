/* =====================================================================
   THE THEME: every colour, letter and print effect in one file
   (why it looks like this: docs/STYLE-GUIDE.md)

   The feel: a loud gig poster for a deadly game show. Black paper, fat
   hand-cut letters, ONE screaming ink per floor plus one accent, hard
   shadows with print dots in them, grit, and a very straight face.

   Change a value, reload, and menus, popups, boxes and pins all follow.
   In CSS these are --ink-black, --ink-pink, --loud, --accent and so on.
   In code: import THEME, { ink } from '../content/theme.js'; ink('pink')
   ===================================================================== */
const THEME = {
  /* the inks. Everything on screen is mixed from these */
  inks: {
    black: '#0c080d',     // the paper. Backgrounds are this, not grey
    night: '#1a1120',     // panels on the paper
    plum: '#2f1f3a',      // raised panels, buttons that aren't the main one
    ash: '#8f8198',       // quiet text on black
    bone: '#fff2d2',      // normal text on black (never pure white)
    amber: '#ffb71a',     // Floor 1's ink, the game's own colour
    pink: '#ff2b84',      // the show: achievements, LIVE, the Showrunner
    acid: '#ecff2e',      // the collapse, critical hits
    green: '#35ff72',     // healing, safe, Floor 2's accent
    cyan: '#23e5e8',      // Safe Rooms, the normal world's sky
    orange: '#ff6d1f',    // fire, fights
    red: '#ff3434',       // hurt, danger, bosses
    violet: '#a467ff',    // magic, Floor 2
  },
  /* the poster pair of each look: one loud ink for big letters and buttons, one accent */
  pairs: {
    day: ['cyan', 'amber'],
    collapse: ['acid', 'pink'],
    stone_labyrinth: ['amber', 'pink'],
    deep_maze: ['violet', 'green'],
    over_city: ['orange', 'cyan'],
  },
  /* Loot Box tiers */
  tiers: { bronze: '#e08a4a', silver: '#cfe0ee', gold: '#ffc81f', platinum: '#7ff0ff', legendary: '#ff8a1f', celestial: '#ff6bf2' },
  /* letters. title: huge words only (its edges are chewed). head: headings, buttons, numbers. label: small capitals. text: reading */
  fonts: {
    title: "'Rubik Dirt', 'Protest Strike', Impact, sans-serif",
    head: "'Protest Strike', Impact, sans-serif",
    label: "'Barlow Condensed', 'Arial Narrow', sans-serif",
    text: "'Barlow', system-ui, sans-serif",
  },
  /* print effects */
  print: {
    tilt: -3,             // degrees big titles lean
    shadow: 5,            // pixels of the hard drop shadow under titles and buttons
    line: 3,              // pixels of the black line round buttons and cards
    corner: 5,            // corner radius. Small: cut paper, not bubbles
    dots: .5,             // 0 to 1: print dots in the shaded side of buildings, monsters and heroes
    dotSize: 5,           // pixels between the dots
    grit: .5,             // 0 to 1: specks and scratches over titles and panels
  },
  /* the black line drawn round monsters and heroes */
  outline: { colour: '#0c080d', width: 1.35 },
  /* how the Showrunner eye is drawn */
  showrunner: { lid: '#ff2b84', white: '#fff2d2', iris: '#ecff2e', pupil: '#0c080d' },
};
export default THEME;
export const ink = (name) => THEME.inks[name] || THEME.tiers[name] || name;
