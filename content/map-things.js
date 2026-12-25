/* =====================================================================
   THINGS THAT STAND ON THE MAP: Safe Rooms, Stairwells, the entrance and
   bosses, and how much room each of them needs. Guide: docs/MAP-THINGS.md

   Every thing has a list of `sizes`, biggest first. The game looks around
   the chosen spot and uses the first one that fits: never inside a
   building, on a road, a path or in water, and with nothing in front of
   its door. In a park you get the whole house; in a narrow street you get
   a door against a wall.

     model    a file in models/props
     scale    how big it is drawn
     box      [left, right, back, front] of the model itself. The checker
              (tools/check.mjs) tells you the right numbers if they're off
     tall     where its name floats
     wall     true = it has a flat back and may stand flush against a building
     front    metres that must stay free in front of the door
   ===================================================================== */
export default {
  safeRoom: { front: 9, sizes: [
    { model: 'safe_room', scale: 1.05, box: [-1.95, 1.95, -1.2, 1.4], tall: 5, wall: true },
    { model: 'safe_room', scale: .8, box: [-1.95, 1.95, -1.2, 1.4], tall: 4.2, wall: true },
    { model: 'safe_door', scale: 1, box: [-1.07, 1.05, -.29, .68], tall: 4.2, wall: true },
    { model: 'safe_door', scale: .8, box: [-1.07, 1.05, -.29, .68], tall: 3.5, wall: true },
  ] },
  entrance: { front: 9, sizes: [
    { model: 'entrance', scale: 1.15, box: [-2.82, 2.83, -2.83, 2.64], tall: 5.6 },
    { model: 'entrance', scale: .85, box: [-2.82, 2.83, -2.83, 2.64], tall: 4.4 },
    { model: 'entrance_arch', scale: 1.05, box: [-1.25, 1.25, -.28, .93], tall: 4.5, wall: true },
    { model: 'entrance_arch', scale: .8, box: [-1.25, 1.25, -.28, .93], tall: 3.6, wall: true },
  ] },
  stairwell: { front: 9, sizes: [
    { model: 'stairwell', scale: 1.2, box: [-2.14, 2.17, -2.17, 1.8], tall: 4.6 },
    { model: 'stairwell', scale: .85, box: [-2.14, 2.17, -2.17, 1.8], tall: 3.6 },
    { model: 'stair_arch', scale: 1.05, box: [-1.14, 1.15, -.3, .57], tall: 4.3, wall: true },
    { model: 'stair_arch', scale: .8, box: [-1.14, 1.15, -.3, .57], tall: 3.5, wall: true },
  ] },
  /* a gate; the lamps around it (js/rules/settlements.js) skip any building */
  settlement: { front: 10, sizes: [
    { model: 'settlement', scale: 1.05, box: [-4.12, 4.12, -.44, .6], tall: 5 },
    { model: 'settlement', scale: .75, box: [-4.12, 4.12, -.44, .6], tall: 3.8 },
    { model: 'settlement', scale: .5, box: [-4.12, 4.12, -.44, .6], tall: 2.9, wall: true },
  ] },

  /* bosses turn to look at you, so they need a round patch. `shrink`: how much smaller they may be
     drawn where it's tight. `round`: how far each one sticks out from its middle (its own size x its
     scale in monsters.js); anyone not listed counts as `usual` */
  boss: { shrink: [1, .8, .64, .5], usual: 1.9, round: { rent_collector: 2, fly_tipper: 1.7, gaffer_sprocket: 1.35, personal_trainer: 1.9, boar_ball: 2.3, the_upline: 2.1, gerbil_wheel: 1.7, rage_elemental: 2.6, big_wheels_beryl: 1.8, maestro_bindweed: 2.4, village_guard: 1.6 } },

  /* how far (metres) a thing may move from its first spot to find room */
  search: 30,
};
