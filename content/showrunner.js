/* =====================================================================
   THE SHOWRUNNER: what the voice of the show says, and when
   (players know it as the System AI; the code calls it the Showrunner)
   Keys are events (docs/EVENTS.md). Each has lines, picked at random and
   never the same twice running.
     { say, if, once }   `if` works like in achievements, `once` = one time ever
     chance              how often it bothers to speak at all (0 to 1)
   {monster}, {level}, {viewers}, {item} are filled in from the event.
   Voice: a delighted, tactless producer. Loves you as television. Short
   sentences. Never swears, never mean about bodies, always deadpan.
   ===================================================================== */
export default {
  name: 'System AI',                // on its speech bubble. Its button and menu: content/system-ai.js
  'fight.started': { chance: .35, lines: [
    { say: 'You versus a wall. An actual wall. I’ve waited my whole career.', if: { monster: 'dead_end' } },
    { say: 'And we’re live. Try to face the front.' }, { say: 'Ooh. It’s a {monster}. Somebody move the good furniture.' }, { say: 'Place your bets. I have.' }, { say: 'Remember to look like you planned this.' }, { say: 'The {monster} is ready. Are we calling this ready?' },
    { say: 'That one is quite a lot bigger than you. I love it. Don’t stop.', if: { levelGap: '>=3' } },
    { say: 'Ladies, gentlemen, assorted vapours: The Rent Collector!', if: { monster: 'rent_collector' } },
    { say: 'He’s brought his skip. He’s brought everyone’s skip.', if: { monster: 'fly_tipper' } }, { say: 'Hard hats on, everyone. Not for safety. It’s his dress code.', if: { monster: 'gaffer_sprocket' } }, { say: 'He’ll shout encouragement. It’s sincere. That’s the frightening part.', if: { monster: 'personal_trainer' } }, { say: 'Black tie, forty guests, no brakes. It’s The Boar Ball!', if: { monster: 'boar_ball' } },
    { say: 'Eight handshakes at once. Count your fingers. Count hers.', if: { monster: 'the_upline' } }, { say: 'He’s run eleven thousand miles and he’s been nowhere. He’d like to discuss it.', if: { monster: 'gerbil_wheel' } }, { say: 'No! Not that one! ...Oh, this is going to be wonderful.', if: { monster: ['rage_elemental', 'village_guard', 'maestro_bindweed'] } }, { say: 'She’s going far too fast to be this large.', if: { monster: 'big_wheels_beryl' } },
    { say: 'He wants everyone out by eleven. It’s been eleven for days.', if: { monster: 'last_orders' } }, { say: 'It’s the removal people. Hold on to something. Hold on to yourself.', if: { monster: 'removal_bear' } },
    { say: 'Goblin! Watch the fruit.', if: { monster: 'goblin' } }, { say: 'It’s a llama. It’s known to us. It’s known to everyone.', if: { monster: 'bad_llama' } }, { say: 'He’s going to play something. Everybody lie down.', if: { monster: 'goblin_bomb_bard' } }, { say: 'Check your bins. Check them quietly.', if: { monster: 'scat_thug' } }, { say: 'Don’t put anything in it that you’d like back.', if: { monster: 'green_slime' } }, { say: 'She’s cross because you moved. She told you not to move.', if: { monster: 'goblin_shamanka' } }, { say: 'Somebody let the frog finish warming up.', if: { monster: 'troglodyte_virtuoso' } }, { say: 'He’ll salute first. You’ve got about a second. Don’t salute back.', if: { monster: 'tuskling_knight' } },
  ] },
  'fight.won': { chance: .5, lines: [
    { say: 'Clean. Horrible, but clean.' }, { say: 'And that is why we don’t let the {monster} do interviews.' }, { say: 'Somewhere, a {monster} family is changing the channel.' }, { say: 'That’s the clip. That’s the one we’re using.' }, { say: 'You did that with your actual arms.' }, { say: 'Applause sign is on. It didn’t need to be.' }, { say: 'Tidy up after yourself. No? Fine.' },
    { say: 'You are held together by adrenaline and editing.', if: { myHealth: '<=20' } }, { say: 'It didn’t even get a turn. It had a turn planned.', if: { turns: 1 } },
  ] },
  'fight.lost': { chance: 1, lines: [
    { say: 'Aaand cut. Pick them up, dust them off, put them back.' }, { say: 'We’ll fix that in the edit. We will not. It was too good.' }, { say: 'You lost to a {monster}. That’s going on a mug.' }, { say: 'Good news: you’re not dead for long.' },
  ] },
  'fight.fled': { chance: .9, lines: [{ say: 'And they’re running. In a circle, but with feeling.' }, { say: 'Tactical! I’m being told it isn’t tactical.' }, { say: 'The {monster} waved. That’s nice. That’s embarrassing.' }] },
  /* being noticed and chased (content/tempers.js). onFoot: true = walking for real: these lines never hurry anybody */
  'chase.started': { chance: .55, lines: [
    { say: 'Something’s coming. It isn’t bringing flowers.', if: { onFoot: false } }, { say: 'You have a follower! Not the good kind.', if: { onFoot: false } }, { say: 'The {monster} would like a word. The word is “aargh”.', if: { onFoot: false } }, { say: 'And there’s the music. I love this bit.', if: { onFoot: false } }, { say: 'They’ve brought friends. That’s nice, that they have friends.', if: { onFoot: false, temper: 'pack' } },
    { say: 'The {monster} is after you, at a dawdle. No rush. Stop whenever you like, it loses interest.', if: { onFoot: true } }, { say: 'You’re being followed very, very slowly. Stand still and it forgets why.', if: { onFoot: true } }, { say: 'It’s coming. It has short legs. Mind the kerb, not the monster.', if: { onFoot: true } },
  ] },
  'chase.lost': { chance: .5, lines: [
    { say: 'It’s lost you. It’s asking a wall.' }, { say: 'Gone! The {monster} is telling everyone it let you go.' }, { say: 'It has stopped to think. That’ll be the rest of its afternoon.', if: { how: ['tired', 'time'] } }, { say: 'It went home. It has a corner to look after.', if: { how: 'home' } }, { say: 'Into the Safe Room! It’s reading the sign on the door. Slowly.', if: { how: 'room' } }, { say: 'You stood still and it walked straight past. We’ve checked. You do look like a lamp post.', if: { how: 'still' } },
  ] },
  'ambush.made': { chance: .6, lines: [{ say: 'It never heard you. Neither did the sound engineer. He’s furious.' }, { say: 'From behind! The rules committee has fainted.' }, { say: 'The {monster} was having such a nice day.' }] },
  'run.failed': { chance: .5, lines: [{ say: 'You ran. It was standing there. Those two facts met.' }, { say: 'Try the other direction. No, the other other one.' }] },
  'monster.warned': { chance: .35, lines: [{ say: 'That’s its patch. It’s drawn a line. You’re on the line.' }, { say: 'The {monster} is asking politely. There’s no second politely.' }] },
  'boss.near': { chance: 1, lines: [
    { say: 'Something with wheels, coming this way. The crowd’s already doing the wave.', if: { monster: 'big_wheels_beryl' } }, { say: 'It’s on the move, and it knows your street.', if: { roams: true } }, { say: 'That’s the guard. Level seventy-five. He’s here for your safety. Mainly from him.', if: { monster: 'village_guard' } },
    { say: 'Careful. That corner belongs to somebody. He’s sitting on it.' }, { say: 'Boss on this street. Big one. I’m not supposed to point, so I’m pointing with my eyebrows.' },
    { say: 'See that number over its head? There’s a nine in it. The nine’s at the front.', if: { levelGap: '>=30' } }, { say: 'There’s a stall up ahead. Don’t make eye contact. She has eight ways to make eye contact.', if: { monster: 'the_upline' } }, { say: 'Can you hear squeaking? It’s getting faster.', if: { monster: 'gerbil_wheel' } },
    { say: 'I can hear a bell. A big one. It’s asking if you’ve got a home to go to.', if: { monster: 'last_orders' } }, { say: 'Somebody’s moving a wardrobe up the street. Uphill. With one hand.', if: { monster: 'removal_bear' } },
    { say: 'Do you smell burning? That’s motivation.', if: { monster: 'personal_trainer' } }, { say: 'If you hear beeping, it’s reversing. If you hear giggling, it isn’t.', if: { monster: 'gaffer_sprocket' } }, { say: 'Somebody’s dumped a whole living room up ahead. It’s being worn.', if: { monster: 'fly_tipper' } }, { say: 'I can hear violins. I can hear them getting closer.', if: { monster: 'boar_ball' } },
  ] },
  'boss.beaten': { chance: 1, lines: [
    { say: 'The wall is down! There’s a road! Where does it go? Down. It always goes down.', if: { monster: 'dead_end' } },
    { say: 'That is the end of the tenancy! The stairs are open. Nobody is charging. This is chaos.', if: { monster: 'rent_collector' } }, { say: 'The skip is yours now. Congratulations on the skip.', if: { monster: 'fly_tipper' } }, { say: 'Site closed! Everybody take your hats off. Everybody put them back on, it’s still falling.', if: { monster: 'gaffer_sprocket' } }, { say: 'And rest! For ever, in his case.', if: { monster: 'personal_trainer' } }, { say: 'The ball is over! Carriages! There are no carriages! It ate the carriages!', if: { monster: 'boar_ball' } },
    { say: 'All eight arms are down! Everybody check your pockets!', if: { monster: 'the_upline' } }, { say: 'And stop! He’s stopped! He’s never stopped before!', if: { monster: 'gerbil_wheel' } }, { say: 'She’s down! The birds are circling! They’re confused, it’s usually the other way round!', if: { monster: 'big_wheels_beryl' } },
    { say: 'He’s closed! He’s finally closed! Somebody finish that pint. Not you.', if: { monster: 'last_orders' } }, { say: 'The wardrobe’s down! There was a whole other bear in it! No. No, that’s a coat.', if: { monster: 'removal_bear' } },
    { say: 'A boss! An actual boss! Somebody wake the network!' },
  ] },
  'loot.earned': { chance: .25, lines: [{ say: 'A box! It’s ticking. No, that’s me.' }, { say: 'There’s a parcel for you. Don’t shake it. It shakes back.' }] },
  'loot.opened': { chance: .3, lines: [{ say: 'Is that everything you dreamed of? Lower your dreams.' }, { say: 'Our stylist wept. In which direction, I couldn’t say.' }, { say: 'Somebody packed that. Somebody was paid.' }] },
  'magic.found': { chance: .8, lines: [{ if: { wild: true }, say: 'Oh, that one’s wrong. That one’s beautifully wrong. Put it on.' }, { if: { kind: 'books' }, say: '{item}. There’s one of those. It’s seen some things. Mostly owners.' }, { if: { kind: 'ours' }, say: '{item}. The props department calls it their masterpiece. The lawyers call it something else.' }, { if: { kind: 'you' }, say: 'We picked that for you. We’ve been watching. Obviously we’ve been watching.' }, { if: { catches: '>=1' }, say: 'It’s magic! It’s also got a small problem. Read the red bit.' }, { say: 'Magic. Handle with care, or don’t. I’m paid either way.' }] },
  'curse.lifted': { chance: 1, lines: [{ say: 'Curse removed. The hat is devastated. It thought this was going somewhere.' }] },
  'fight.saved': { chance: 1, lines: [{ say: 'That should have killed you. I had the music ready and everything.' }] },
  'gear.dust': { chance: 1, lines: [{ say: 'And it’s dust. Somewhere, somebody else has just opened a very bad box.' }] },
  'gear.equipped': { chance: .3, lines: [{ say: 'Now that is an outfit. It is definitely an outfit.' }, { say: 'The {item}. Bold. Structurally bold.' }, { say: 'Turn around. Yes. No. Yes.' }] },
  'gear.tossed': { chance: .5, lines: [{ say: 'You threw it away. The audience gasped. One of them wanted it.' }] },
  'roamer.saw': { chance: 1, lines: [{ say: 'It’s seen you. It’s coming over. Look casual. Not like that.' }, { say: 'The squeaking has changed direction.', if: { monster: 'gerbil_wheel' } }, { say: 'He’s spotted you. He’s spotted your glass. You haven’t got a glass. He’s furious.', if: { monster: 'last_orders' } }, { say: 'It’s checked its list. It’s looked at you. It’s ticked something.', if: { monster: 'removal_bear' } }] },
  'species.chosen': { chance: 1, lines: [{ say: '{name}! It’s official. We’ve already printed the mugs.' }, { say: 'A new shape! The wardrobe department has resigned. Again.' }, { say: 'Oh, they’ve changed their mind. The mugs. Think of the mugs.', if: { changed: true } }] },
  'class.chosen': { chance: 1, lines: [{ say: 'Our very own {name}. There’s no salary. There’s no pension. There’s a hat, but it’s conceptual.' }, { say: 'A job! At last! Your mother can stop telling people you’re “between floors”.' }, { say: 'A career change. Brave. Third this season. The other two are statues.', if: { changed: true } }] },
  'settlement.entered': { chance: 1, lines: [{ say: 'Welcome to {name}. Twinned with a crater.', if: { fresh: true } }, { say: '{name}. Nothing bites in here. It’s awful for ratings.', if: { fresh: true } }] },
  'level.up': { chance: 1, lines: [{ say: 'Level {level}! Your numbers are going up. Please don’t ask what they were for before.' }, { say: 'Level {level}. You’re officially harder to insure.' }, { say: 'Level {level}. Growth! Medically, probably fine.' }] },
  'pet.found': { chance: 1, lines: [{ say: 'They picked the {name}! I had money on the other one! I always have money on the other one!' }, { say: 'It’s out of the cage. It’s looking at them. Nobody move. Somebody film it.' }] },
  'pet.won': { chance: 1, lines: [{ say: '{name} has chosen a crawler! Out of everybody! Out of one!' }, { say: 'It licked them. That’s a contract. Down here that’s a contract.' }] },
  'pet.down': { chance: .7, lines: [{ say: '{name} is down! Don’t write in! It’s having a rest! Please don’t write in!' }, { say: 'It’s fine. It’s breathing. The switchboard isn’t.' }] },
  'pet.grown': { chance: 1, lines: [{ say: '{name} is all grown up! I remember when it was the size of a sandwich. I remember thinking about it.' }] },
  'pet.fed': { chance: .12, lines: [{ say: 'They gave it the good snack. They haven’t eaten since Tuesday. The crowd’s in pieces.', if: { loves: true } }, { say: 'It ate the packet as well. That’s the best bit of the packet.' }] },
  'skill.learned': { chance: .35, lines: [{ say: '{name}! You’ve done it once, so it’s a skill now. That’s how qualifications work.' }, { say: 'They’ve discovered {name}. Somebody update the leaflet.' }] },
  'skill.gift': { chance: 1, lines: [{ say: '{gift}! That’s what practice gets you. That, and knees like yours.' }, { say: 'Level {to} {name}. We’ve had a small certificate made. It’s very small.' }, { say: 'They can do {gift} now. Everybody take one step back.' }, { say: 'Fifteen. FIFTEEN. In {name}. I’ve gone cold.', if: { to: 15 } }] },
  'stamina.empty': { chance: 1, lines: [{ say: 'They’re out of puff! Find them a chair. Not that one, it bites.' }, { say: 'And there go the legs. Lovely legs. Decorative, now.' }] },
  'stats.spent': { chance: .6, lines: [{ say: 'Improvements! We’ve updated your trading card. There’s one. I’ve got it.' }, { say: 'Bigger numbers. The audience adores a number.' }] },
  'gear.sold': { chance: .5, lines: [{ say: 'Sold! To the hairy gentleman behind the counter. He’ll regret it. He always does.' }] },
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
