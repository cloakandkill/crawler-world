/* =====================================================================
   THE SHOW, WITH FRIENDS                          guide: docs/SOCIAL.md
   Achievements, Showrunner lines and Viewer Count bumps for things you do
   with other players. Same format as achievements.js, showrunner.js and
   viewers.js. Only used when online play is on, so nobody who plays alone
   sees an achievement they can't get.
   ===================================================================== */
export default {
  achievements: [
    { id: 'soc_first_bump', name: 'Contactless Greeting', about: 'Make a friend.', when: 'friend.added', box: ['adventurer', 'bronze'], icon: 'fist', say: 'A friend! Statistically, one of you is the funny one. We’ll let the audience decide.' },
    { id: 'soc_five_friends', name: 'Suspiciously Popular', about: 'Have five friends.', when: 'friend.added', if: { friends: '>=5' }, box: ['patron', 'bronze'], icon: 'heart', say: 'Five friends. Either you’re charming or you have snacks. I’m checking your bag.' },
    { id: 'soc_party', name: 'Safety in Numbers', about: 'Be in a party of three or more.', when: 'party.joined', if: { members: '>=3' }, box: ['adventurer', 'bronze'], icon: 'swords', say: 'Three of you, one brain between you. That’s a full house, for this show.' },
    { id: 'soc_guild', name: 'Signed in Something', about: 'Buy a guild charter.', when: 'guild.founded', box: ['adventurer', 'silver'], icon: 'key', say: 'You own a guild now. It comes with a hall, a vault and a smell. Two of those are upgradeable.' },
    { id: 'soc_joined', name: 'One of Us', about: 'Join a guild.', when: 'guild.joined', box: ['adventurer', 'bronze'], icon: 'door', say: 'They let you in. I’d ask to see the rules. I’d ask to see if there are rules.' },
    { id: 'soc_trade', name: 'No Returns', about: 'Finish a trade.', when: 'trade.done', box: ['adventurer', 'bronze'], icon: 'box', say: 'A fair trade! Both of you think you won. That’s how you can tell.' },
    { id: 'soc_giver', name: 'Unsolicited Parcel', about: 'Send ten care packages.', when: 'gift.sent', count: 10, box: ['patron', 'bronze'], icon: 'box', say: 'Ten parcels. Nobody asked. Everybody’s crying. Great television.' },
    { id: 'soc_backstage', name: 'Access All Areas', about: 'Go Backstage to a party member.', when: 'party.jump', box: ['adventurer', 'bronze'], icon: 'door', say: 'You’ve been behind the curtain! Now you know how it’s done. Tell nobody. Tell them it’s magic.' },
    { id: 'soc_host', name: 'Open House', about: 'Have a party member come to you through Backstage.', when: 'party.visited', box: ['adventurer', 'bronze'], icon: 'key', say: 'A visitor! They came all that way. They’ve not wiped their feet.' },
    { id: 'soc_top', name: 'Appointment Viewing', about: 'Finish a week in the Top Ten.', when: 'topten.placed', if: { rank: '<=10' }, box: ['patron', 'silver'], icon: 'eye', say: 'You’re on the board! There are posters. You look surprised in all of them.' },
    { id: 'soc_duel', name: 'Friendly Fire', about: 'Win a duel against a friend.', when: 'duel.won', box: ['adventurer', 'silver'], icon: 'fist', say: 'You beat up a friend for entertainment. Ours, mostly. Lovely form.' },
    { id: 'soc_duel_ten', name: 'Season Rivalry', about: 'Win ten duels.', when: 'duel.won', count: 10, box: ['patron', 'silver'], icon: 'swords', say: 'Ten wins! We’re selling scarves in both colours. Yours sell better.' },
    { id: 'soc_duel_up', name: 'Punching Upstairs', about: 'Win a duel against a friend three levels above you.', when: 'duel.won', if: { levelGap: '>=3' }, box: ['adventurer', 'gold'], icon: 'fist', say: 'They were bigger, stronger and better dressed. You were rude about it. Marvellous.' },
    { id: 'soc_raid', name: 'Group Project', about: 'Beat a boss together with your party.', when: 'raid.won', if: { fallen: false }, box: ['adventurer', 'gold'], icon: 'swords', say: 'A group project where everybody did some work! We’ve called the historians.' },
    { id: 'soc_raid_four', name: 'Too Many Cooks', about: 'Beat a boss with four or more of you.', when: 'raid.won', if: { members: '>=4', fallen: false }, box: ['patron', 'gold'], icon: 'swords', say: 'Four of you on one boss. It’s asking for a union rep.' },
  ],
  lines: {
    'friend.added': { chance: 1, lines: [{ say: 'Oh good, they’ve met. This always goes well until it doesn’t.' }, { say: 'A friendship! Somebody start the violin. The other violin.' }] },
    'party.joined': { chance: .8, lines: [{ say: 'A party! More people, same number of plans.' }] },
    'party.visited': { chance: 1, lines: [{ say: 'And who’s this, coming out of the wall? It’s a guest star!' }, { say: 'You’ve got company. The nice kind. Try to look like you were busy.' }] },
    'party.home': { chance: .6, lines: [{ say: 'Back where you started. The audience calls that a full circle. I call it a short walk.' }] },
    'party.cut': { chance: .5, lines: [{ say: 'Paid for something somebody else did. You’re management now.' }] },
    'guild.founded': { chance: 1, lines: [{ say: 'A new guild! The sponsors are asking what it stands for. I said stairs.' }] },
    'guild.level': { chance: 1, lines: [{ say: 'Your guild has gone up in the world. Not literally. Literally it’s still in a hole.' }] },
    'contract.done': { chance: 1, lines: [{ say: 'Contract complete. Everybody did their bit. One of you did most of the bits.' }] },
    'trade.done': { chance: .6, lines: [{ say: 'Goods have changed hands. Fingers were counted. We’re fine.' }] },
    'vote.decided': { chance: 1, lines: [{ say: 'Your fans have spoken! They usually do. It’s hard to make them stop.' }] },
    'duel.won': { chance: .7, lines: [{ say: 'A win! Check that you’re still friends. The numbers do better if you’re not.' }, { say: 'And that is why we film friendships.' }] },
    'duel.lost': { chance: .7, lines: [{ say: 'You lost to somebody who knows where you live. Sleep well.' }, { say: 'Beautiful losing. Really committed.' }] },
    'duel.draw': { chance: 1, lines: [{ say: 'You knocked each other out. That’s the closest thing to teamwork I’ve seen all week.' }] },
    'raid.won': { chance: 1, lines: [{ say: 'Down it goes! Everybody point at whoever hit it last. Everybody point at yourselves. Good.' }] },
    'favorite.got': { chance: 1, lines: [{ say: 'You’re somebody’s favourite. I’d find out who before celebrating.' }] },
  },
  excitement: { 'friend.added': { base: 120 }, 'party.joined': { base: 80 }, 'party.jump': { base: 90 }, 'party.visited': { base: 90 }, 'guild.founded': { base: 400 }, 'guild.joined': { base: 150 }, 'contract.done': { base: 250 }, 'trade.done': { base: 40 }, 'vote.decided': { base: 200 }, 'duel.won': { base: 180 }, 'duel.lost': { base: 90 }, 'raid.won': { base: 400 } },
};
