/* =====================================================================
   ACHIEVEMENTS                                guide: docs/ADD-AN-ACHIEVEMENT.md
   when   the event it listens for (the list is in docs/EVENTS.md)
   if     facts that must fit: a word, true/false, or a comparison in quotes
          such as "<=10" or ">=3"
   count  how many times it must happen (leave out for once)
   box    [which box, which tier]
   say    what the Showrunner says when it lands
   ===================================================================== */
export default [
  { id: 'first_blood', name: 'Somebody Else’s Blood', about: 'Win a fight.', when: 'fight.won', box: ['adventurer', 'bronze'], icon: 'swords',
    say: 'You won. On purpose, I think. We’ll check the footage.' },
  { id: 'knuckle_sandwich', name: 'Knuckle Sandwich', about: 'Win a fight with your bare hands.', when: 'fight.won', if: { weapon: 'bare_hands', ownsWeapon: true }, box: ['adventurer', 'silver'], icon: 'fist',
    say: 'You own a weapon. I’ve seen it. It’s in your bag, feeling useless.' },
  { id: 'by_a_thread', name: 'Held Together by Spite', about: 'Win a fight with 10% health or less.', when: 'fight.won', if: { myHealth: '<=10' }, box: ['adventurer', 'silver'], icon: 'heart',
    say: 'That is not a health bar, that is a rumour. The crowd is on its feet. Some of them have several.' },
  { id: 'punching_up', name: 'Punching Up', about: 'Beat something three levels above you.', when: 'fight.won', if: { levelGap: '>=3' }, box: ['adventurer', 'gold'], icon: 'up',
    say: 'It was bigger, meaner and better qualified. It is now none of those things.' },
  { id: 'untouchable', name: 'Not Today, Thank You', about: 'Win a fight of three turns or more without being hit.', when: 'fight.won', if: { hitsTaken: 0, turns: '>=3' }, box: ['adventurer', 'silver'], icon: 'dodge',
    say: 'Not a scratch. The special effects team would like a word. They feel wasted.' },
  { id: 'that_was_rude', name: 'That Was Rude', about: 'Win a fight in one turn.', when: 'fight.won', if: { turns: 1 }, box: ['adventurer', 'bronze'], icon: 'bolt',
    say: 'It had a whole speech ready.' },
  { id: 'learning_experience', name: 'Learning Experience', about: 'Lose a fight.', when: 'fight.lost', box: ['adventurer', 'bronze'], icon: 'skull',
    say: 'You died, a bit. We’ve put you back. Please enjoy this box of sympathy.' },
  { id: 'cardboard_cutout', name: 'Mostly Packaging', about: 'Open five Loot Boxes.', when: 'loot.opened', count: 5, box: ['adventurer', 'bronze'], icon: 'box',
    say: 'Your reward for opening boxes is a box. I’m told this is called a loop.' },
  { id: 'load_bearing', name: 'Load-Bearing Forehead', about: 'Walk through three walls.', when: 'wall.crossed', count: 3, box: ['adventurer', 'bronze'], icon: 'wall',
    say: 'There is a path. It’s the flat bit. You keep choosing the other bit.' },
  { id: 'paid_in_full', name: 'Paid in Full', about: 'Beat The Rent Collector.', when: 'boss.beaten', if: { monster: 'rent_collector' }, box: ['adventurer', 'gold'], icon: 'key',
    say: 'The Rent Collector is late. As in, the late Rent Collector. Thank you, I’ve been holding that one.' },
];
