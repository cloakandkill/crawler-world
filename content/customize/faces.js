/* =====================================================================
   FACES: eyes, brows and mouths, drawn with ink      guide: docs/CUSTOMIZE.md
   They are numbers, so every one of them can also blink, scowl, wince
   and grin. Sizes are in face units: the face is 300 wide and 200 high,
   an eye sits at (31, 91), the mouth at (0, 146).
     eyes   w half width · up, low how far the lids open · tilt outer corner up (+)
            peak where the upper lid is highest (-1 nose, 1 ear) · iris size · lid line thickness
            lash 0 to 3 · crease line above · bags line below · heavy lid hanging over (0 to 1)
     brows  x0, x1 from nose to ear · y height · tilt outer end up (+) · arch · thick at the nose, middle and end
            gap 0 to 1 a shaved gap · wild loose hairs · joined grows together
     mouths w half width · curve corners up (+) · lean one side up · line thickness · upper, lower lip fullness
            open how far · teeth 'top' | 'grit' | 'gap' | 'gold' | 'fang' · tongue · toothpick
   Copy a line, give it a new id, change the numbers. Never reuse or rename an id: saves use them.
   ===================================================================== */
export default {
  eyes: [
    { id: 'steady', name: 'Steady', w: 15, up: 7.6, low: 5, tilt: 1, peak: -.1, iris: 6.6, lid: 3, crease: 1, bags: .3 },
    { id: 'wide', name: 'Wide awake', w: 15, up: 10, low: 7, tilt: 0, peak: 0, iris: 6.8, lid: 2.6, crease: .8 },
    { id: 'narrow', name: 'Narrow', w: 16, up: 5.2, low: 3.6, tilt: 2, peak: .1, iris: 6.4, lid: 3.4, crease: .6, bags: .3 },
    { id: 'almond', name: 'Almond', w: 16.5, up: 7, low: 4.6, tilt: 4, peak: .15, iris: 6.6, lid: 3.2, lash: 1, crease: .7 },
    { id: 'lashes', name: 'Long lashes', w: 16, up: 8.6, low: 5.6, tilt: 3, peak: .1, iris: 7, lid: 3.8, lash: 3, crease: 1 },
    { id: 'monolid', name: 'Smooth lid', w: 16, up: 6, low: 4.4, tilt: 3, peak: .1, iris: 6.4, lid: 3.4, crease: 0 },
    { id: 'hooded', name: 'Hooded', w: 15.5, up: 6.4, low: 4.8, tilt: -1, peak: .2, iris: 6.4, lid: 3.8, heavy: .5, crease: 0, bags: .4 },
    { id: 'tired', name: 'No sleep', w: 15, up: 6, low: 5, tilt: -2, peak: 0, iris: 6.3, lid: 3, heavy: .35, crease: 1, bags: 1 },
    { id: 'cold', name: 'Cold stare', w: 15.5, up: 5.6, low: 4.2, tilt: 2, peak: -.35, iris: 4.8, lid: 3.8, crease: .5, bags: .4 },
    { id: 'round', name: 'Round', w: 13.5, up: 10, low: 8, tilt: 0, peak: 0, iris: 7.6, lid: 2.6, crease: .6 },
    { id: 'downturned', name: 'Soft', w: 15.5, up: 7.6, low: 5.6, tilt: -4, peak: -.15, iris: 6.8, lid: 2.8, lash: 1, crease: 1, bags: .4 },
    { id: 'cat', name: 'Cat flick', w: 16, up: 7.2, low: 4.6, tilt: 5, peak: .3, iris: 6.6, lid: 4, lash: 2, flick: 1, crease: .8 },
    { id: 'old', name: 'Seen it all', w: 14.5, up: 6, low: 4.4, tilt: -3, peak: -.1, iris: 5.8, lid: 2.6, heavy: .3, crease: 1, bags: 1, crow: 1 },
    { id: 'wild', name: 'Wild', w: 15.5, up: 10.5, low: 8, tilt: 1, peak: -.2, iris: 4.6, lid: 3.2, crease: 1, bags: .6, veins: 1 },
    { id: 'sleepy', name: 'Half asleep', w: 15.5, up: 7.6, low: 5, tilt: -1, peak: 0, iris: 6.8, lid: 3.4, heavy: .7, crease: 1 },
    { id: 'slit', name: 'Slit pupils', w: 16, up: 8, low: 5.4, tilt: 3.5, peak: .1, iris: 8, lid: 3.4, crease: .7, pupil: 'slit' },
    { id: 'blank', name: 'No pupils', w: 15.5, up: 7.6, low: 5.2, tilt: 2, peak: 0, iris: 0, lid: 3.6, crease: .8 },
    { id: 'odd', name: 'One lazy lid', w: 15, up: 8, low: 5.4, tilt: 0, peak: 0, iris: 6.6, lid: 3, crease: .8, oneLid: .55, bags: .3 },
  ],
  brows: [
    { id: 'plain', name: 'Plain', x0: 12, x1: 49, y: 71, tilt: 1, arch: 4, thick: [6, 6.5, 2] }, { id: 'thick', name: 'Thick', x0: 10, x1: 51, y: 71, tilt: 1, arch: 3.4, thick: [9, 10, 4], wild: .4 }, { id: 'thin', name: 'Thin', x0: 13, x1: 50, y: 69, tilt: 2, arch: 6, thick: [3, 3, 1] },
    { id: 'straight', name: 'Straight', x0: 11, x1: 50, y: 72, tilt: 1, arch: .6, thick: [7, 7, 4] }, { id: 'arched', name: 'High arch', x0: 13, x1: 50, y: 70, tilt: 1, arch: 9, thick: [5.5, 6, 1.6] }, { id: 'angry', name: 'Angry', x0: 9, x1: 50, y: 73, tilt: 9, arch: 2.4, thick: [8, 8, 3] },
    { id: 'worried', name: 'Worried', x0: 12, x1: 48, y: 71, tilt: -7, arch: 2.6, thick: [6.5, 6, 2.4] }, { id: 'bushy', name: 'Bushy', x0: 8, x1: 53, y: 71, tilt: 1, arch: 3, thick: [11, 12, 7], wild: 1 }, { id: 'one', name: 'Just the one', x0: 0, x1: 50, y: 73, tilt: 2, arch: 3, thick: [7, 8, 3], joined: 1, wild: .4 },
    { id: 'slit', name: 'Shaved slit', x0: 11, x1: 50, y: 71, tilt: 3, arch: 4, thick: [7.5, 7.5, 2.4], gap: .68 }, { id: 'raised', name: 'One raised', x0: 12, x1: 49, y: 71, tilt: 2, arch: 4, thick: [6.5, 7, 2], raise: 7 }, { id: 'short', name: 'Short', x0: 13, x1: 36, y: 71, tilt: 1, arch: 1.6, thick: [8, 8, 5] },
    { id: 'pointed', name: 'Pointed', x0: 11, x1: 53, y: 72, tilt: 11, arch: 1, thick: [7, 6, .8] }, { id: 'none', name: 'Gone', x0: 0, x1: 0, y: 0, tilt: 0, arch: 0, thick: [0, 0, 0] },
  ],
  mouths: [
    { id: 'flat', name: 'Unimpressed', w: 18, curve: 0, line: 2.8, upper: 3.6, lower: 4.8 }, { id: 'half', name: 'Half a smile', w: 18.5, curve: 1.6, lean: 2.4, line: 2.8, upper: 3.4, lower: 4.6 }, { id: 'smile', name: 'Smile', w: 21, curve: 4.4, line: 2.8, upper: 3, lower: 4.4 }, { id: 'frown', name: 'Frown', w: 18.5, curve: -3.4, line: 3, upper: 3.2, lower: 4.8 },
    { id: 'smirk', name: 'Smirk', w: 19, curve: 2, lean: 5, line: 3, upper: 3.2, lower: 4.4 }, { id: 'grin', name: 'Grin', w: 22, curve: 5, line: 2.4, upper: 2.8, lower: 3.8, open: 5.5, teeth: 'top' }, { id: 'grit', name: 'Gritted', w: 20, curve: -1, line: 2.6, upper: 2.6, lower: 3.4, open: 6.4, teeth: 'grit' }, { id: 'full', name: 'Full lips', w: 18.5, curve: .6, line: 2.4, upper: 6, lower: 7.6, paint: .35 },
    { id: 'pout', name: 'Pout', w: 15, curve: -1.2, line: 2.4, upper: 5.2, lower: 7, paint: .25 }, { id: 'gap', name: 'Gap tooth', w: 21, curve: 4.4, line: 2.4, upper: 2.8, lower: 4, open: 5, teeth: 'gap' }, { id: 'gold', name: 'Gold tooth', w: 21, curve: 4, lean: 3, line: 2.4, upper: 2.8, lower: 4, open: 5, teeth: 'gold' }, { id: 'fang', name: 'One fang', w: 19, curve: 1.4, lean: 2, line: 2.8, upper: 3.4, lower: 4.4, teeth: 'fang' },
    { id: 'toothpick', name: 'Toothpick', w: 18, curve: .4, lean: 1.6, line: 2.8, upper: 3.4, lower: 4.4, toothpick: 1 }, { id: 'tongue', name: 'Tongue out', w: 20, curve: 4, line: 2.4, upper: 3, lower: 4, open: 5, teeth: 'top', tongue: 1 }, { id: 'oh', name: 'Oh', w: 9, curve: 0, line: 2.4, upper: 3, lower: 4, open: 9 }, { id: 'thin', name: 'Thin line', w: 19, curve: -.6, line: 3.2, upper: 1.2, lower: 2 },
  ],
  /* what each face does in the game. eyes: open (1 = as drawn), low (lower lid raised), look down; brows: down, tilt; mouth: numbers put in place of the player's own */
  moods: {
    calm: {}, blink: { open: 0 },
    fight: { open: .82, low: .35, browDown: 5, browTilt: 8, mouth: { curve: -1.6, open: 6.6, teeth: 'grit', w: 1.06, tongue: 0 } },
    hurt: { open: .12, low: .5, browDown: 3, browTilt: -9, mouth: { curve: -4, open: 9, teeth: 'top', w: 1, tongue: 0 }, sweat: 1 },
    win: { open: .92, low: .3, browDown: -4, browTilt: 1, mouth: { curve: 6.4, open: 7.5, teeth: 'top', w: 1.16 } },
    shout: { open: 1.12, low: 0, browDown: 2, browTilt: 7, mouth: { curve: 0, open: 15, teeth: 'top', w: .92, tongue: 0 } },
  },
};
