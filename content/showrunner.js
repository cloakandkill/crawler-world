/* =====================================================================
   THE SHOWRUNNER: what the voice of the show says, and when
   Keys are events (docs/EVENTS.md). Each has lines, picked at random and
   never the same twice running.
     { say, if, once }   `if` works like in achievements, `once` = one time ever
     chance              how often it bothers to speak at all (0 to 1)
   {monster}, {level}, {viewers}, {item} are filled in from the event.
   Voice: a delighted, tactless producer. Loves you as television. Short
   sentences. Never swears, never mean about bodies, always deadpan.
   ===================================================================== */
export default {
  name: 'The Showrunner',
  'fight.started': { chance: .35, lines: [
    { say: 'And we’re live. Try to face the front.' }, { say: 'Ooh. It’s a {monster}. Somebody move the good furniture.' }, { say: 'Place your bets. I have.' }, { say: 'Remember to look like you planned this.' }, { say: 'The {monster} is ready. Are we calling this ready?' },
    { say: 'That one is quite a lot bigger than you. I love it. Don’t stop.', if: { levelGap: '>=3' } },
    { say: 'Ladies, gentlemen, assorted vapours: The Rent Collector!', if: { monster: 'rent_collector' } },
  ] },
  'fight.won': { chance: .5, lines: [
    { say: 'Clean. Horrible, but clean.' }, { say: 'And that is why we don’t let the {monster} do interviews.' }, { say: 'Somewhere, a {monster} family is changing the channel.' }, { say: 'That’s the clip. That’s the one we’re using.' }, { say: 'You did that with your actual arms.' }, { say: 'Applause sign is on. It didn’t need to be.' }, { say: 'Tidy up after yourself. No? Fine.' },
    { say: 'You are held together by adrenaline and editing.', if: { myHealth: '<=20' } }, { say: 'It didn’t even get a turn. It had a turn planned.', if: { turns: 1 } },
  ] },
  'fight.lost': { chance: 1, lines: [
    { say: 'Aaand cut. Pick them up, dust them off, put them back.' }, { say: 'We’ll fix that in the edit. We will not. It was too good.' }, { say: 'You lost to a {monster}. That’s going on a mug.' }, { say: 'Good news: you’re not dead for long.' },
  ] },
  'fight.fled': { chance: .9, lines: [{ say: 'And they’re running. In a circle, but with feeling.' }, { say: 'Tactical! I’m being told it isn’t tactical.' }, { say: 'The {monster} waved. That’s nice. That’s embarrassing.' }] },
  'boss.beaten': { chance: 1, lines: [{ say: 'That is the end of the tenancy! The stairs are open. Nobody is charging. This is chaos.' }] },
  'loot.earned': { chance: .25, lines: [{ say: 'A box! It’s ticking. No, that’s me.' }, { say: 'There’s a parcel for you. Don’t shake it. It shakes back.' }] },
  'loot.opened': { chance: .3, lines: [{ say: 'Is that everything you dreamed of? Lower your dreams.' }, { say: 'Our stylist wept. In which direction, I couldn’t say.' }, { say: 'Somebody packed that. Somebody was paid.' }] },
  'gear.equipped': { chance: .3, lines: [{ say: 'Now that is an outfit. It is definitely an outfit.' }, { say: 'The {item}. Bold. Structurally bold.' }, { say: 'Turn around. Yes. No. Yes.' }] },
  'gear.tossed': { chance: .5, lines: [{ say: 'You threw it away. The audience gasped. One of them wanted it.' }] },
  'level.up': { chance: 1, lines: [{ say: 'Level {level}! Your numbers are going up. Please don’t ask what they were for before.' }, { say: 'Level {level}. You’re officially harder to insure.' }, { say: 'Level {level}. Growth! Medically, probably fine.' }] },
  'saferoom.entered': { chance: .6, lines: [{ say: 'And we’re off air. I’ll be outside. Watching the door. Longingly.' }, { say: 'Safe Room. No cameras. One camera. It’s a small one.' }] },
  'saferoom.left': { chance: .4, lines: [{ say: 'They’re back! Look alive, everybody. You too.' }] },
  'wall.crossed': { chance: .8, lines: [{ say: 'That was a wall. You wore it.' }, { say: 'The corridor is right there. It’s the bit without the wall in it.' }, { say: 'You have a dent now. So does the set. We’re billing one of you.' }] },
  'viewers.mark': { chance: 1, lines: [{ say: '{viewers} viewers! One of them is very rich and extremely bored. There’s a Patron Box for you.' }] },
  'stairwell.found': { chance: 1, lines: [{ say: 'The Stairwell! Going down, second door on the doom.' }] },
  'floor.entered': { chance: 0, lines: [{ say: '' }] },
  'floor.cleared': { chance: 1, lines: [{ say: 'Down they go! I love this part. It’s all downhill. That’s the format.' }] },
  'floor.timeout': { chance: 1, lines: [{ say: 'Time! The floor is resetting. Keep your things, you’ll want them. Same hole, fresh rats.' }] },
  'walk.tooFast': { chance: 1, lines: [{ say: 'You appear to be in a vehicle. The show is paused. If you’re the one driving, put me away.' }] },
  'saferoom.moved': { chance: 0, lines: [{ say: '' }] },
  idle: { chance: .7, lines: [
    { say: 'Nothing is happening. It’s happening beautifully.' }, { say: 'We’ve cut to adverts. Take your time. They’re very long adverts.' }, { say: 'A viewer asks: do your knees always do that?' }, { say: 'The rats have formed a queue. They’re more organised than the council was.' }, { say: 'I’m told your street used to have a bakery. I’m told I sat on it.' }, { say: 'If you’re lost, follow the arrow. If you’re not lost, act lost. It tests well.' },
  ] },
};
