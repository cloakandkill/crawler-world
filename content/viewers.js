/* =====================================================================
   VIEWER COUNT                                guide: docs/ADD-AN-ACHIEVEMENT.md
   What people see = a steady audience that grows with level and
   achievements + excitement, which fades by half every halfLifeMinutes of
   play. Only things done in the game count. Speed, distance and time of
   day never do.
   ===================================================================== */
export default {
  start: 40,
  perLevel: 60, perAchievement: 45,     // the steady audience
  halfLifeMinutes: 10,
  repeatFactor: .6,                     // the same trick again within 10 minutes is worth this much of the last time
  excitement: {
    'fight.won':     { base: 60, closeFight: 400, wayAboveLevel: 250, bareHanded: 300, untouched: 180 },   // closeFight: won at 15% health or less · wayAboveLevel: 3+ levels up
    'fight.lost':    { base: 120 },     // they do love a fall
    'fight.fled':    { base: -80 },
    'chase.started': { base: 25 },
    'chase.lost':    { base: 60 },      // however it ended: standing still counts as much as anything
    'ambush.made':   { base: 90 },
    'boss.beaten':   { base: 900 },
    'boss.near':     { base: 40 },
    'achievement.earned': { base: 150 },
    'loot.opened':   { base: 25 },
    'oddment.used':  { base: 5 },
    'gear.tossed':   { base: 35 },
    'floor.cleared': { base: 1200 },
    'wall.crossed':  { base: 15 },
  },
  patronBoxAt: [[1000, 'bronze'], [5000, 'bronze'], [15000, 'silver'], [50000, 'gold']],   // once per mark on each floor
};
