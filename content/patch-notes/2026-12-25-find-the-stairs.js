/* guide: docs/PATCH-NOTES.md */
export default {
  title: 'The stairs moved further away',
  say: 'Somebody kept finding the stairs in two seconds. The stairs have been spoken to.',
  changed: [
    'The first Stairwell is 600 m or more from your first Safe Room. One you’ve already found stays put until you start a floor again.',
    'You’ve found a Stairwell when you’re within 40 m of it, not from down the street.',
    'A new version never covers the game. The System AI button gets a “New” mark: tap it and reload when it suits you.',
  ],
  fixed: [
    'Reloading in the middle of a lesson carries on from the same step. A practice rat you beat stays beaten.',
    'A tap on a name tag always means that Safe Room, Stairwell or monster, whatever is behind it. Also inside Safe Rooms.',
  ],
};
