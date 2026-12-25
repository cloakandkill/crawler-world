/* =====================================================================
   TEMPERS: who minds you, who comes after you, who runs
                                               guide: docs/TEMPERS.md
   `kinds` are the tempers. `who` gives one to every monster in
   content/monsters.js: a word ('pack'), or a word plus changes:
     mortarback: { is: 'territorial', speed: .6 }
   A monster that isn't listed is `otherwise`.

   does      what happens once it has noticed you:
               'ignore' looks at you and carries on · 'chase' · 'warn' = tells
               you to leave first, and chases if you don't · 'run' = runs away
   sight     how far it can see, in metres (walls block it)
   angle     how wide it sees, in degrees. 360 = eyes in the back of its head
   hearing   how far off it hears you walk, through walls. Standing still is silent
   feels     knows you're there within this many metres, whatever you do
   notice    seconds of seeing you before it's sure. Close by it's quicker
   alert     seconds between "!" and the first step: your warning
   speed     when chasing or running: 1 = your own pace when tapping to walk
   keeps     the longest it will chase, in seconds
   follows   seconds it still knows where you went once it can't see you
   leash     metres from its own spot before it turns back (0 = none)
   ground    'warn' only: how close to its spot is too close, and
   warns     seconds you get to leave
   calls     its own kind within this many metres joins in
   catches   'fight' = a fight, you go first · 'pounce' = it gets one swing in
             first (you can dodge it)
   pursues   true = run from a fight with it and it comes after you
   brave     true = never scared of you, however strong you get
   danger    1 = a normal chance to get away from in a fight · .5 = half as hard to
             outrun · 1.5 = harder

   All of this is for tapping to walk. With real GPS walking content/stealth.js
   (`street`) slows everything to less than a stroll, and nobody pounces.
   ===================================================================== */
export default {
  kinds: {
    calm:        { name: 'Minds its own business', does: 'ignore', sight: 38, angle: 150, hearing: 14, notice: 1.4, alert: 0, speed: .7, keeps: 0, follows: 0, catches: 'fight' },
    territorial: { name: 'Has a patch', does: 'warn', sight: 46, angle: 200, hearing: 18, notice: 1, alert: .7, warns: 2.6, ground: 34, leash: 90, speed: .92, keeps: 9, follows: 2, catches: 'fight' },
    hunting:     { name: 'Hunts', does: 'chase', sight: 66, angle: 130, hearing: 26, notice: 1, alert: 1, speed: 1, keeps: 15, follows: 5, catches: 'pounce', pursues: true },
    pack:        { name: 'Hunts in a pack', does: 'chase', sight: 56, angle: 140, hearing: 24, notice: 1, alert: 1.1, speed: 1.02, keeps: 12, follows: 3.5, calls: 48, catches: 'fight', pursues: true },
    ambusher:    { name: 'Lies in wait', does: 'chase', sight: 27, angle: 360, hearing: 12, notice: .5, alert: .65, speed: 1.12, keeps: 5, follows: 1, leash: 70, catches: 'pounce' },
    shy:         { name: 'Would rather not', does: 'run', sight: 44, angle: 240, hearing: 24, notice: .8, alert: .4, speed: .85, keeps: 6, follows: 0, catches: 'fight', danger: .6 },
    guard:       { name: 'Holds its corner', does: 'ignore', sight: 34, angle: 360, hearing: 0, notice: 1.6, alert: 0, speed: .8, keeps: 0, follows: 0, catches: 'fight', brave: true },
  },
  otherwise: 'calm',

  who: {
    /* ---------- Floor 1 ---------- */
    grout_rat: 'shy',
    lampjaw: { is: 'ambusher', speed: 1.02 },                          // the light is the bait
    mortarback: { is: 'territorial', speed: .62, warns: 3.4, brave: true, danger: .6 },   // detached property, slow removal
    penny_wisp: 'calm',
    coat_stalker: { is: 'hunting', speed: .84, notice: 1.6, keeps: 22, follows: 10 },      // slow, patient, still there
    feral_trolley: { is: 'hunting', speed: 1.18, angle: 80, keeps: 6, follows: .5, catches: 'fight', pursues: false },   // one mad dash, can't corner
    goblin: 'pack',
    goblin_engineer: { is: 'calm', sight: 26 },                        // busy
    goblin_bomb_bard: 'pack',
    goblin_shamanka: { is: 'territorial', warns: 2 },
    scatterer: { is: 'shy', speed: 1.05, notice: .4, calls: 40 },      // one goes, they all go
    brood_guardian: { is: 'territorial', ground: 40, warns: 1.8, catches: 'pounce', brave: true },   // the eggs
    green_slime: { is: 'calm', sight: 16, feels: 6 },
    scat_thug: 'hunting',
    bad_llama: { is: 'territorial', speed: .98 },
    rot_sticker: { is: 'ambusher', speed: .98 },
    chilly_goat: { is: 'territorial', warns: 1.6, speed: 1.05, keeps: 6 },
    troglodyte_basher: { is: 'hunting', keeps: 10 },
    troglodyte_virtuoso: { is: 'calm', hearing: 30 },                  // practising. Has good ears
    tuskling_knight: { is: 'hunting', alert: 1.7, speed: .9, catches: 'fight', brave: true },        // salutes first
    tuskling_courtesan: 'calm',

    /* ---------- Floor 2 ---------- */
    brindle_grub: { is: 'calm', sight: 8, hearing: 9, notice: 2.5 },   // asleep
    cow_tailed_grub: { is: 'calm', sight: 16 },
    brindled_vespa: { is: 'hunting', speed: 1.14, follows: 2, danger: 1.3 },
    mind_horror: { is: 'hunting', speed: .72, sight: 34, feels: 22, notice: 1.8, follows: 9 },       // hears you think: sneaking doesn't fool it up close
    danger_dingo: { is: 'pack', speed: 1.08, alert: .9, danger: 1.2 },
    kobold: 'pack',
    clurichaun: { is: 'pack', speed: .82, notice: 1.6, pursues: false },   // drunk, but there are a lot of them
    laminak: { is: 'territorial', ground: 38, speed: 1 },
    bugaboo: { is: 'ambusher', alert: .55, catches: 'pounce' },
    sat_nag: { is: 'hunting', speed: .7, keeps: 25, follows: 12, catches: 'fight', pursues: false },  // recalculating
    cone_crab: { is: 'territorial', speed: .75, warns: 3 },            // road closed

    /* ---------- Floor 3 ---------- */
    street_urchin: 'calm',                                             // in the books: leave its rubbish alone and it leaves you alone
    circus_lemur: { is: 'ambusher', sight: 34, calls: 45, keeps: 7 },
    clown: { is: 'territorial', warns: 3 },                            // tickets, please
    shambling_berserker: { is: 'hunting', speed: .78, keeps: 18, follows: 7, brave: true },
    shadow_leak: 'ambusher',
    mold_lion: { is: 'pack', speed: 1.1, danger: 1.2 },
    krasue: { is: 'pack', speed: 1.1, sight: 62, angle: 200, danger: 1.2 },
    brain_boiler: { is: 'territorial', sight: 28, ground: 26, notice: 1.6 },   // do not disturb
    ruin_flocker: { is: 'shy', calls: 40, speed: 1.05 },
    ink_elemental: { is: 'territorial', leash: 60 },

    /* ---------- bosses: they hold their corner. The hopelessly strong ones are slow and give you a lot of warning ---------- */
    rent_collector: 'guard', fly_tipper: 'guard', gaffer_sprocket: 'guard', personal_trainer: 'guard', boar_ball: 'guard',
    the_upline: 'guard', gerbil_wheel: 'guard', big_wheels_beryl: 'guard', village_guard: 'guard',   // the guard only minds you if you start it
    rage_elemental: { is: 'territorial', sight: 62, ground: 46, warns: 4.5, notice: 2, speed: .72, leash: 95, keeps: 12, follows: 3, brave: true, danger: .7 },
    dead_end: 'guard', last_orders: 'guard', removal_bear: 'guard',
    maestro_bindweed: { is: 'territorial', sight: 55, ground: 42, warns: 4, notice: 2, speed: .7, leash: 80, keeps: 10, brave: true, danger: .7 },
  },
};
