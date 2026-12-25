/* =====================================================================
   BODIES AND FACES BY NUMBERS                 guide: docs/CUSTOMIZE.md
   Every body and face is the same model, stretched. 0 is the middle,
   -1 and 1 are the ends of the slider (you may go a little past them for
   species). Everything worn stretches along, so nothing needs refitting.

   sliders  what a player can move by hand, in this order
   types    one-tap bodies: any sliders left out are 0
   noses, jaws, ears    one-tap face shapes, the same way
   ops      what each face slider really does: push (move) or swell (grow)
            the points within `r` of `at` (left side; the right is mirrored)
   ===================================================================== */
export default {
  sliders: {
    body: [
      ['height', 'Height', 'Short', 'Tall'], ['build', 'Build', 'Thin', 'Heavy'], ['muscle', 'Muscle', 'Soft', 'Strong'], ['shoulders', 'Shoulders', 'Narrow', 'Broad'],
      ['bust', 'Chest', 'Flat', 'Full'], ['waist', 'Waist', 'Slim', 'Wide'], ['belly', 'Belly', 'None', 'Round'], ['hips', 'Hips', 'Narrow', 'Wide'], ['legs', 'Legs', 'Short', 'Long'], ['head', 'Head', 'Small', 'Big'], ['hands', 'Hands', 'Small', 'Big'],
    ],
    face: [
      ['jaw', 'Jaw', 'Narrow', 'Wide'], ['chin', 'Chin', 'Short', 'Long'], ['cheeks', 'Cheeks', 'Hollow', 'Full'], ['cheekbones', 'Cheekbones', 'Soft', 'Sharp'], ['brow', 'Brow bone', 'Smooth', 'Heavy'], ['eyeSize', 'Eyes', 'Small', 'Big'], ['eyeGap', 'Eye distance', 'Close', 'Wide'],
      ['noseWidth', 'Nose width', 'Slim', 'Broad'], ['noseLength', 'Nose length', 'Short', 'Long'], ['noseOut', 'Nose size', 'Flat', 'Proud'], ['noseTip', 'Nose tip', 'Down', 'Up'], ['bridge', 'Nose bridge', 'Scooped', 'Bumped'], ['lips', 'Lips', 'Thin', 'Full'], ['mouthWidth', 'Mouth', 'Narrow', 'Wide'], ['earSize', 'Ears', 'Small', 'Big'], ['earOut', 'Ear angle', 'Flat', 'Out'],
    ],
  },
  types: [
    { id: 'average', name: 'Average', v: {} },
    { id: 'lean', name: 'Lean', v: { build: -.7, muscle: .1, waist: -.3, legs: .15 } },
    { id: 'lanky', name: 'Lanky', v: { height: .8, build: -.95, shoulders: -.2, legs: .5, hands: .3 } },
    { id: 'small', name: 'Small', v: { height: -.85, build: -.35, shoulders: -.35, head: .35, legs: -.15 } },
    { id: 'athletic', name: 'Athletic', v: { muscle: .55, shoulders: .35, waist: -.35, legs: .15 } },
    { id: 'curvy', name: 'Curvy', v: { height: -.15, build: .1, shoulders: -.45, bust: .75, waist: -.55, hips: .75, muscle: -.2, hands: -.35 } },
    { id: 'slender', name: 'Slender', v: { build: -.55, shoulders: -.6, bust: .4, waist: -.45, hips: .3, muscle: -.25, hands: -.4 } },
    { id: 'strong', name: 'Strong', v: { build: .25, muscle: 1, shoulders: .8, waist: -.1, height: .25, hands: .35 } },
    { id: 'stocky', name: 'Stocky', v: { height: -.55, build: .45, muscle: .5, shoulders: .45, waist: .4, legs: -.4, hands: .35 } },
    { id: 'soft', name: 'Soft', v: { build: .45, muscle: -.5, belly: .45, waist: .35, hips: .3, bust: .25 } },
    { id: 'heavy', name: 'Heavy', v: { build: 1, muscle: -.2, belly: .85, waist: .6, hips: .35, bust: .35 } },
    { id: 'plump', name: 'Full-figured', v: { build: .75, shoulders: -.25, bust: 1, waist: .1, belly: .35, hips: 1, muscle: -.3, hands: -.2 } },
    { id: 'barrel', name: 'Barrel', v: { build: .55, muscle: .6, shoulders: .7, belly: .6, waist: .5, legs: -.3, height: .1 } },
    { id: 'giant', name: 'Giant', v: { height: 1, build: .5, muscle: .75, shoulders: .8, head: -.45, hands: .7 } },
  ],
  jaws: [
    { id: 'plain', name: 'Plain', v: {} }, { id: 'square', name: 'Square', v: { jaw: .8, chin: .25, cheeks: -.2, brow: .35 } }, { id: 'round', name: 'Round', v: { jaw: .25, chin: -.5, cheeks: .9, cheekbones: -.4 } }, { id: 'long', name: 'Long', v: { jaw: -.3, chin: .95, cheeks: -.35 } },
    { id: 'heart', name: 'Heart', v: { jaw: -.8, chin: -.1, cheekbones: .6, cheeks: .1 } }, { id: 'sharp', name: 'Chiselled', v: { jaw: .35, chin: .4, cheeks: -.9, cheekbones: .9, brow: .4 } }, { id: 'gaunt', name: 'Gaunt', v: { jaw: -.35, chin: .3, cheeks: -1.1, cheekbones: 1, eyeSize: .1 } }, { id: 'heavy', name: 'Heavy', v: { jaw: 1.1, chin: .1, cheeks: 1, brow: .5 } }, { id: 'soft', name: 'Soft', v: { jaw: -.35, chin: -.3, cheeks: .4, cheekbones: .2, brow: -.6 } }, { id: 'lantern', name: 'Lantern', v: { jaw: .9, chin: 1.1, cheeks: -.1, brow: .7 } },
  ],
  noses: [
    { id: 'plain', name: 'Plain', v: {} }, { id: 'button', name: 'Button', v: { noseWidth: -.2, noseLength: -.8, noseOut: -.25, noseTip: .8, bridge: -.6 } }, { id: 'broad', name: 'Broad', v: { noseWidth: 1.1, noseOut: .1, bridge: -.4 } }, { id: 'hooked', name: 'Hooked', v: { noseLength: .6, noseOut: .6, noseTip: -.9, bridge: 1 } }, { id: 'long', name: 'Long', v: { noseLength: 1, noseOut: .3, noseWidth: -.2 } }, { id: 'snub', name: 'Snub', v: { noseLength: -.5, noseTip: 1.1, noseWidth: .3, bridge: -.8 } },
    { id: 'straight', name: 'Straight', v: { noseOut: .3, bridge: .4, noseWidth: -.4 } }, { id: 'broken', name: 'Boxer', v: { noseWidth: .8, noseOut: -.4, bridge: .7, noseLength: .1 } }, { id: 'proud', name: 'Proud', v: { noseOut: 1.1, noseWidth: .3, noseLength: .3, bridge: .4 } }, { id: 'flat', name: 'Flat', v: { noseOut: -.9, noseWidth: .7, bridge: -.7 } }, { id: 'sharp', name: 'Sharp', v: { noseWidth: -1, noseOut: .7, noseTip: .1, bridge: .2 } }, { id: 'bulb', name: 'Bulbous', v: { noseWidth: .9, noseOut: .7, noseLength: .1, noseTip: .2, bridge: -.3 } },
  ],
  /* at: [x, height, z] on the body in model units (feet 0, eyes 2.32, chin 2.09). r: how far it reaches. move: units pushed at 1. grow: swells round `at` */
  ops: {
    jaw: [{ at: [.115, 2.175, .02], r: [.07, .085, .11], move: [.026, 0, 0] }, { at: [.07, 2.12, .11], r: [.05, .05, .06], move: [.013, 0, 0] }],
    chin: [{ at: [0, 2.1, .13], r: [.1, .06, .1], move: [0, -.026, .008], mid: true }],
    cheeks: [{ at: [.115, 2.225, .1], r: [.055, .06, .08], move: [.022, 0, .01] }],
    cheekbones: [{ at: [.125, 2.275, .12], r: [.04, .03, .055], move: [.013, .003, .006] }, { at: [.115, 2.215, .11], r: [.05, .035, .06], move: [-.011, 0, -.006] }],
    brow: [{ at: [.075, 2.368, .185], r: [.07, .026, .06], move: [0, -.002, .015] }, { at: [0, 2.362, .195], r: [.03, .022, .04], move: [0, 0, .006], mid: true }],
    eyeSize: [{ at: [.079, 2.32, .19], r: [.062, .05, .07], grow: [.2, .2, 0] }],
    eyeGap: [{ at: [.079, 2.32, .19], r: [.06, .055, .07], move: [.0105, 0, 0] }],
    noseWidth: [{ at: [0, 2.252, .225], r: [.055, .035, .06], grow: [.42, 0, 0], mid: true }, { at: [0, 2.31, .205], r: [.035, .05, .04], grow: [.28, 0, 0], mid: true }],
    noseLength: [{ at: [0, 2.24, .235], r: [.055, .032, .055], move: [0, -.018, 0], mid: true }],
    noseOut: [{ at: [0, 2.262, .245], r: [.045, .05, .05], move: [0, 0, .026], mid: true }],
    noseTip: [{ at: [0, 2.25, .256], r: [.032, .024, .032], move: [0, .019, .003], mid: true }],
    bridge: [{ at: [0, 2.315, .215], r: [.026, .026, .035], move: [0, 0, .0145], mid: true }],
    lips: [{ at: [0, 2.2035, .205], r: [.05, .012, .03], move: [0, .0045, .007], mid: true }, { at: [0, 2.175, .205], r: [.045, .0135, .03], move: [0, -.0055, .008], mid: true }],
    mouthWidth: [{ at: [0, 2.19, .19], r: [.075, .03, .06], grow: [.24, 0, 0], mid: true }],
    earSize: [{ at: [.2, 2.305, -.03], r: [.045, .085, .065], grow: [.1, .42, .42] }],
    earOut: [{ at: [.215, 2.315, -.055], r: [.035, .08, .05], move: [.034, 0, .008] }],
    /* for species (content/customize/species.js), not sliders */
    earPoint: [{ at: [.205, 2.365, -.045], r: [.035, .036, .045], move: [.05, .1, -.05] }],
    snout: [{ at: [0, 2.215, .2], r: [.095, .07, .1], move: [0, .004, .085], mid: true }],
    tuskJaw: [{ at: [0, 2.15, .17], r: [.1, .055, .08], move: [0, .004, .035], mid: true }],
  },
};
