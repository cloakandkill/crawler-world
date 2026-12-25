/* =====================================================================
   ITEMS                                       guide: docs/ADD-LOOT.md
   weapons: `power` is for level 1, Bronze; tiers and levels multiply it.
     moves: three per weapon. hurts (1 = your power), hits, ring = seconds the
     ring takes (shorter is harder), rest = turns before you can use it again,
     and optional extras: crit (chance of double), stun (chance it loses a
     turn), guard (share taken off the next hit), cost (share of your health).
   armour: `slot` is head, body, back or hands; `armour` works like power.
   snacks: used from the bag or in a fight.
   `model` is a file in models/props, `main` its colour. The metal parts
   take the colour of the tier.
   ===================================================================== */
export default {
  weapons: {
    bare_hands: {
      name: 'Bare hands', power: 0, always: true, icon: 'fist', swing: 'punch',
      about: 'Came with the body.',
      moves: [
        { id: 'jab', name: 'Jab', hurts: 1, ring: 1.0, rest: 0, about: 'Quick and rude' },
        { id: 'haymaker', name: 'Haymaker', hurts: 1.8, ring: .78, rest: 2, about: 'You will hear it coming. So will they' },
        { id: 'headbutt', name: 'Headbutt', hurts: 1.5, ring: .95, rest: 1, cost: .05, stun: .35, about: 'May stun. Costs you a little' },
      ],
    },
    kerbstone_maul: {
      name: 'Kerbstone Maul', power: 7, model: 'kerbstone_maul', icon: 'maul', swing: 'overhead',
      about: 'Council property. The council is no longer asking.',
      moves: [
        { id: 'swing', name: 'Swing', hurts: 1.15, ring: 1.1, rest: 0, about: 'Slow, heavy, honest' },
        { id: 'kerb', name: 'Kerb Appeal', hurts: 2.2, ring: .8, rest: 3, about: 'All of it, at once' },
        { id: 'paving', name: 'Loose Paving', hurts: .9, ring: 1.0, rest: 3, stun: .85, about: 'Nearly always stuns' },
      ],
    },
    railing_spear: {
      name: 'Railing Spear', power: 5, model: 'railing_spear', icon: 'spear', swing: 'thrust',
      about: 'Used to keep people out of a garden. Still does.',
      moves: [
        { id: 'thrust', name: 'Thrust', hurts: 1.05, ring: .95, rest: 0, crit: .2, about: 'Sometimes hits twice as hard' },
        { id: 'doublepoke', name: 'Double Poke', hurts: .8, hits: 2, ring: .85, rest: 1, crit: .15, about: 'Two for one' },
        { id: 'keepoff', name: 'Keep Off', hurts: 1.1, ring: .9, rest: 3, guard: .8, about: 'Holds the next hit away' },
      ],
    },
    bin_lid_discus: {
      name: 'Bin-Lid Discus', power: 4, model: 'bin_lid_discus', icon: 'discus', swing: 'throw',
      about: 'It comes back. Nobody knows why. Do not ask it.',
      moves: [
        { id: 'fling', name: 'Fling', hurts: 1.05, ring: .95, rest: 0, guard: .2, about: 'And a little cover on the way back' },
        { id: 'ricochet', name: 'Ricochet', hurts: .62, hits: 3, ring: .8, rest: 2, about: 'Three walls, three hits' },
        { id: 'lid', name: 'Lid Down', hurts: .5, ring: 1.0, rest: 2, guard: .9, heal: .1, about: 'Hide behind it, catch your breath' },
      ],
    },
  },
  armour: {
    cone_helm:   { name: 'Traffic Cone Helm', slot: 'head', armour: 3, model: 'cone_helm', main: '#ff7a2a', icon: 'helm', about: 'Visible from space, where most of your viewers are.' },
    stop_plate:  { name: 'Stop Sign Breastplate', slot: 'body', armour: 5, model: 'stop_plate', main: '#d8323c', icon: 'plate', about: 'A clear message. Monsters mostly cannot read.' },
    duvet_cape:  { name: 'Duvet Cape', slot: 'back', armour: 3, model: 'duvet_cape', main: '#7a8fe0', icon: 'cape', about: 'Four and a half tog of raw power.' },
    oven_mitts:  { name: 'Battle Oven Mitts', slot: 'hands', armour: 2, model: 'oven_mitt', main: '#e0566a', icon: 'mitts', about: 'Rated to 220 degrees and one Lampjaw.' },
  },
  snacks: {
    flat_cola:   { name: 'Flat Cola', heals: .4, icon: 'can', colour: '#d8433c', about: 'Gives back 40% of your health and none of the fizz.' },
    flapjack:    { name: 'Emergency Flapjack', heals: 1, icon: 'bar', colour: '#e0a040', about: 'Full health. Found behind a radiator.' },
  },
  slots: { head: 'Head', body: 'Body', back: 'Back', hands: 'Hands' },
};
