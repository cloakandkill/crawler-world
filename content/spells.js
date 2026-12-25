/* =====================================================================
   SPELLS                                          guide: docs/STATS.md
   Cast in a fight from the Magic button. Paid for with mana, and you have
   as much mana as Intelligence.

   needs   the Intelligence at which everybody learns it
   cost    mana
   hurts   1 = an ordinary hit. Spells ignore armor. Leave out for none
   ring    seconds the ring takes (shorter is harder)
   stun    chance the monster loses its next turn · heal  share of your health
   hits    more than one bolt · rest  turns before you can cast it again
   short   what it does, for the list in a fight (40 letters or fewer). {heal} becomes the share it heals
   colour  an ink from content/theme.js · icon  js/ui/icons.js
   Copy a line to add one. Never rename an id: it may be in a quick slot.
   ===================================================================== */
export default {
  magic_missile: { name: 'Magic Missile', needs: 4, cost: 3, hurts: 1.05, ring: .92, icon: 'spark', colour: 'violet', short: 'A hit that ignores armor', about: 'Goes round corners. Goes through armor. Goes off a bit early if you’re nervous.' },
  heal:          { name: 'Heal', needs: 7, cost: 4, heal: .3, rest: 2, icon: 'heart', colour: 'green', short: 'Gives back {heal} of your health', about: 'Gives back 30% of your health. Smells faintly of plasters.' },
  stage_fright:  { name: 'Stage Fright', needs: 11, cost: 5, hurts: .6, stun: .95, ring: .95, rest: 3, icon: 'eye', colour: 'pink', short: 'A small hit. It should miss a turn', about: 'Shows it the audience. It forgets what it was doing.' },
  fireball:      { name: 'Fireball', needs: 16, cost: 9, hurts: 2.4, ring: .74, rest: 3, icon: 'drop', colour: 'orange', short: 'A huge hit. The ring closes fast', about: 'Large, round and extremely on fire. Stand well back from yourself.' },
};
