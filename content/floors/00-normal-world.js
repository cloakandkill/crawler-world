/* FLOOR 0: the normal world, before the collapse. No monsters, no timer:
   it only plays a scene (content/scenes/collapse.js) and ends at the
   dungeon entrance. Guide: docs/CHANGE-THE-OPENING.md */
export default {
  id: 'normal_world', number: 0, name: 'The Normal World', short: 'Home',
  look: 'day',
  rules: [{ use: 'scene', play: 'collapse' }],
  next: 'tutorial',
};
