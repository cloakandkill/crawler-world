/* guide: docs/PATCH-NOTES.md */
export default {
  title: 'Walk straight there',
  say: 'Crawlers can now cross a road without going round the block. Viewers called it growth. I called it overdue.',
  new: [
    'Tap anywhere and you go straight there. Only buildings and water are in the way. Bridges count as ground',
    'The low walls on Floor 1 drop as you reach them, and crossing them no longer hurts. Solid blocks still do',
    'Tap a name tag to walk to that monster or door',
  ],
  changed: [
    'You walk right up to a monster or a door before it starts. With GPS your reach is as long as before',
    'Your hero speeds up, turns and stops smoothly, and the camera follows without shaking',
  ],
  fixed: [
    'No more long detours to a spot right beside you, like under a bridge',
    'A tap with a wobbly thumb no longer gets lost',
    'The walk no longer stops for a moment while the map loads',
  ],
};
