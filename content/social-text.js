/* =====================================================================
   CRAWLER WORLD: THE WORDS ON THE SOCIAL SCREENS
   ---------------------------------------------------------------------
   Change anything between the quotes. Keep the {names in braces}: the
   game fills them in. A list [ "one", "two" ] means one is picked at
   random. Buttons fit best under 14 letters.
   ===================================================================== */
export const TEXT = {
  /* general */
  "social": "Social", "you": "You", "someone": "A crawler", "done": "Done", "cancel": "Cancel", "back": "Back", "close": "Close", "save": "Save", "more": "More",
  "err.now": "That didn't work just now. Try again in a moment.", "err.offline": "No connection. Try again when you're back online.", "err.testing": "That stays off while you're testing.",
  "time.now": "now", "time.min": "{n} min", "time.hour": "{n} h", "time.day": "{n} d",
  "seen.now": "Playing now", "seen.hour": "Here in the last hour", "seen.today": "Here today", "seen.week": "Here this week", "seen.long": "Not seen lately",
  "needsAccount.title": "Off air", "needsAccount.text": "Friends, parties and guilds need an account. Sign in from Menu, then come back.",

  /* joining the game: account, name, gold, Fan Boxes, Safe Rooms */
  "account": "Account", "account.none": "Sign in for friends and guilds", "account.guest": "Guest. Add Google or an email to keep it", "account.in": "Signed in with {how}", "account.offline": "Offline right now",
  "name": "Your crawler name", "name.ask": "What do we call you?", "name.note": "The audience needs something to chant. Friends see this name.", "name.hint": "2 to 14 letters", "name.yes": "Put it in lights", "name.short": "Two letters at least.", "name.saved": "You're {name} now.",
  "title.fine": "Walking uses your location. Other players see you only if you say so. Look up while you play.",
  "menu.seen": "Other players can see you", "menu.hidden": "You're hidden from other players", "menu.see": "Being seen",
  "connecting": "Finding your seat…", "offline.start": "Couldn't reach the online part. You're playing on this phone for now.",
  "cloud.about": "level {level}, floor {floor}", "cloud.new": "a brand new game", "cloud.loaded": "Your online game is here.",
  "gold.got": "+{n} gold", "gold.about": "gold, for food, guilds and trades", "perk.xp": "+{n} XP from your party and guild",
  "fan.open": "A Fan Box! Your friends are voting on it.", "fan.nobody": "There's a Fan Box waiting. It needs a friend to vote. Tap Social.",
  "room.guild": "Hall, vault and gear chest. It's behind the spare door in every Safe Room", "room.door": "Guild hall", "room.none": "The guild desk", "room.noneNote": "Buy a charter, or find a guild to join",

  /* tabs */
  "tab.people": "Friends", "tab.party": "Party", "tab.guild": "Guild", "tab.chats": "Chats", "tab.trade": "Trade", "tab.top": "Top Ten",

  /* friends */
  "people.code": "Your crawler code", "people.share": "Fist bump", "people.shareNote": "Send a friend your link. Bumped fists means you can chat, trade and team up.",
  "people.title": "Friends", "people.none": "Nobody yet. The audience finds that sad and a little funny.", "people.requests": "Want to bump fists", "people.asked": "Waiting for an answer",
  "people.find": "Find someone", "people.findHint": "Name or code", "people.search": "Search", "people.nobody": "No crawler by that name or code.", "people.blocked": "Blocked", "people.gifts": "{n} care packages left to send today", 
  
  "friend.asks": "{name} wants to bump fists", "friend.self": "That's you. Lovely to meet you.", "friend.unblockFirst": "You blocked them. Unblock them first.", "friend.already": "You're already friends.", "friend.waiting": "Already asked. Waiting for their answer.",
  "friend.full": "That's {n} friends, which is the most you can have.", "friend.sent": "Fist extended to {name}.", "friend.cant": "You can't send a request to that player.", "friend.new": "You and {name} are friends now.", "friend.removed": "Friend removed.", "friend.blocked": "{name} is blocked.",
  "friend.level": "You and {name}: {level}", "friend.accept": "Bump", "friend.decline": "No", "friend.add": "Bump fists", "friend.stop": "Take back", "friend.unblock": "Unblock",
  "friend.remove.title": "Remove {name}?", "friend.remove.text": "Your friendship level and your chat are deleted. Open trades are called off.", "friend.remove.yes": "Remove",
  "friend.block.title": "Block {name}?", "friend.block.text": "You disappear for each other: on the map, in search, chats, trades and lists. The friendship and its chat are deleted. They aren't told.", "friend.block.yes": "Block",
  "find.short": "Type at least {n} letters.",
  "bump.message": "Bump fists with {name} in Crawler World. My code is {code}.", "bump.copied": "Link copied. Send it to a friend.", "bump.code": "Your code is {code}", "bump.unknown": "That link's player couldn't be found.",
  "bump.ask.title": "Bump fists with {name}?", "bump.ask.text": "They'll get a friend request from you.", "bump.ask.yes": "Bump",
  "person.level": "Level {n}", "person.floor": "Floor {n}", "person.viewers": "viewers", "person.perks": "Trade fee: {fee} gold · Prizes per care package: {rolls}", "person.next": "{n} points to {name}", "person.best": "As close as it gets.",
  "person.chat": "Chat", "person.trade": "Trade", "person.gift": "Care package", "person.party": "Ask into party", "person.guild": "Ask into guild", "person.remove": "Remove friend", "person.block": "Block",
  "fav.give": "Make favorite", "fav.take": "Favorite", "fav.friends": "Only friends can be favorites.", "fav.full": "You have {n} favorites. Take one back first.", "fav.given": "{name} is your favorite. Their Viewer Count goes up.", "fav.got": "You're somebody's favorite. Fans: {n}", "fav.count": "Favorite of {n}",

  /* care packages */
  "gift.sent": "Care package on its way to {name}.", "gift.arrived": "{name} sent you a care package.", "gift.unopened": "They haven't opened your last one yet.", "gift.today": "One a day each. You've sent theirs.", "gift.none": "No care packages left today.", "gift.tooMany": "That's {n} opened today. Tomorrow's another day.",
  "gift.open": "Open", "gift.title": "Care package", "gift.from": "From {name}",

  /* where you are */
  "near.title": "Being seen", "near.switch": "Other players can see me", "near.on": "You're on the map", "near.off": "You're hidden", "near.onShort": "While you play, players close by see you", "near.offShort": "No player sees you",
  "near.explain": "While you play, everyone close by sees your name and hero somewhere in a square about 150 metres wide, never the spot itself. When you close the game you're gone from the map. If the connection drops, it takes {minutes} minutes.",
  "near.exactTitle": "Friends see my exact spot", "near.exactNote": "Only friends you accepted, and only when they're close by.",
  "near.hiddenNote": "Hidden means nobody sees you on the map or that you're playing. You still see others, friends can still write to you, and your name stays on the Top Ten. Only your party can still find you, and only if you let them come.",
  "near.signIn": "Players will see you once you're signed in. That's in the Menu, under Account.", "near.nowSeen": "You're on the map now. Wave.", "near.nowHidden": "You're hidden. Nobody can see you.", "near.together": "{name} is close by. Friendship goes up.", "near.about": "{name}, about here", "near.badge": "Close by",
  "people.around": "Playing near you", "hidden": "Hidden crawler", "hiddenPage.title": "Nobody here", "hiddenPage.text": "This crawler isn't available.",

  /* chat */
  "chat.title": "Chats", "chat.none": "Nothing here yet. Say something the producers can use.", "chat.new": "New message from {name}", "chat.closed": "You can't write here any more.", "chat.slow": "Slow down a little.", "chat.refused": "That message was refused.",
  "chat.sticker": "[{name}]", "chat.event": "News", "chat.hint": "Message", "chat.send": "Send", "chat.older": "Earlier messages", "chat.party": "Party", "chat.guild": "Guild", "chat.start": "Say hi", "chat.bad": "Couldn't load the messages.",

  /* things that happened, shown in party and guild chats. {who} did it */
  "said.boss.beaten": "{who} beat {a}", "said.floor.cleared": "{who} cleared {a}", "said.achievement": "{who} earned: {a}", "said.title": "{who} named {a}: {b}", "said.rank": "{who} made {a} {b}", "said.gave": "{who} put {a} gold in the vault", "said.bought": "{who} upgraded the hall: {a}, level {b}",
  "said.put": "{who} put {a} in the chest", "said.took": "{who} took {a} from the chest", "said.guild.joined": "{who} joined the guild", "said.other": "{who} did something",
  "did.boss.beaten": "beat {a}", "did.floor.cleared": "cleared {a}", "did.achievement": "earned {a}",

  /* parties */
  "party.none.title": "No party", "party.none.text": "Up to {n} friends. You see each other's health, share a chat, and take a cut whenever somebody beats a boss.",
  "party.name": "Party name", "party.start": "Start a party", "party.invite": "Invite friends", "party.inviteNone": "No friends to ask right now.", "party.ask": "Ask", "party.lead": "Leader", "party.titleSet": "Give a title", "party.titleHint": "Any title. They have to live with it.", "party.makeLead": "Make leader", "party.kickButton": "Remove", "party.rename": "Rename", "party.leaveButton": "Leave party",
  "party.bonus": "Playing together: +{xp}% experience", "party.bonusNone": "+{xp}% experience for each member playing now", "party.cuts": "Party cut: a share when somebody beats a boss, clears a floor or earns an achievement.",
  "party.already": "You're already in a party.", "party.removed": "You're no longer in that party.", "party.joined": "{name} joined the party.", "party.gone": "That party is full or gone.", "party.cut": "{name} {what}. Your cut: {got}", "party.noStatus": "No news yet",
  "party.switch.title": "Join {group}?", "party.switch.text": "You'll leave the party you're in.", "party.switch.yes": "Switch", "party.leave.title": "Leave {group}?", "party.leave.text": "The others carry on without you.", "party.leave.yes": "Leave",
  "party.kick.title": "Remove {name}?", "party.kick.text": "They leave the party now. You can ask them again later.", "party.kick.yes": "Remove", "party.lead.title": "Make {name} the leader?", "party.lead.text": "They get to hand out the titles. You know what that means.", "party.lead.yes": "Hand over",
  "invite.p": "{name} asks you into the party {group}", "invite.g": "{name} asks you into the guild {group}", "invite.title": "Invites", "invite.join": "Join", "invite.no": "No", "invite.in": "They're already in.", "invite.sent": "{name} has been asked.", "invite.maybe": "{name} can't be asked right now. It may be full, or they may not be your friend.", "invite.kindp": "Party, asked by {name}", "invite.kindg": "Guild, asked by {name}",

  /* letting your party come to you, through Backstage in Safe Rooms. "come.explain" says what is shared: keep it true */
  "come.head": "Getting together", "come.switch": "Let my party come to me", "come.on": "While you play, they can come to the Safe Room nearest you", "come.off": "Nobody can come to you",
  "come.explain": "This shows your party, and nobody else, where the Safe Room nearest you is in the real world. If you play at home, that's roughly where you live. While you're close to each other on the map, you both see the other's exact spot. It ends when you close the game or turn this off, and players you blocked never see it.",
  "come.how": "To go to somebody: step into any Safe Room, tap Backstage, and pick them.",
  "come.ask.title": "Let your party come to you?", "come.ask.text": "From any Safe Room, your party could step out of the one nearest you, wherever you are. That shows them where it is in the real world. If you play at home, that's roughly where you live. While you're close to each other on the map, you both see the other's exact spot.\nIt only works while you play. Change it any time on the Party screen.", "come.ask.yes": "Let them come", "come.ask.no": "No, not now",
  "come.nowOn": "Your party can come to you now.", "come.nowOff": "Your door is shut. Nobody can come to you.", "come.arrived": "{name} just came out of a Safe Room near you.",

  /* guilds */
  "guild.none.title": "No guild", "guild.none.text": "A guild shares a hall, a vault, a gear chest and a chat. Members earn renown for it just by playing.", "guild.found": "Buy a charter", "guild.foundNote": "{gold} gold, from level {level}, in a Safe Room.", "guild.find": "Find a guild", "guild.findHint": "Guild name", "guild.nobody": "No guild by that name.",
  "guild.nameLabel": "Guild name", "guild.mottoLabel": "Motto", "guild.crest": "Crest", "guild.ask": "Ask to join", "guild.askedAlready": "Asked", "guild.members": "Members", "guild.hall": "Hall", "guild.chest": "Chest", "guild.settings": "Settings", "guild.chat": "Chat", "guild.asks": "Asking to join", "guild.letIn": "Let in", "guild.no": "No",
  "guild.vault": "Vault", "guild.give": "Give gold", "guild.giveNote": "Gold in the vault is only ever spent on the hall.", "guild.upgrades": "Hall upgrades", "guild.buy": "Upgrade", "guild.maxed": "That's already at its highest level.", "guild.vaultShort": "Not enough gold in the vault.", "guild.levelShort": "Lv {n}", "guild.full": "The guild is full. Upgrade the Bunk Room.",
  "guild.renown": "{n} renown", "guild.renownNext": "{n} to {title}", "guild.week": "{n} this week", "guild.contract": "This week's contract", "guild.contractLeft": "{time} left", "guild.contractMine": "You've done your part.", "guild.contractNone": "Add at least one to share the reward.", "guild.claim": "Collect",
  "guild.memberLine": "{week} renown this week · {gold} gold given", "guild.promote": "Make {rank}", "guild.demote": "Make {rank}", "guild.title": "Give a title", "guild.kickButton": "Remove", "guild.handButton": "Make {rank}", "guild.leaveButton": "Leave guild", "guild.closeButton": "Close guild", "guild.canInvite": "Who can invite", "guild.canTake": "Who can take from the chest", "guild.canSpend": "Who can spend the vault",
  "guild.already": "You're already in a guild.", "guild.name": "The name needs at least {n} letters.", "guild.levelNeeded": "Charters are sold from level {n}.", "guild.gold": "You need {n} gold.", "guild.rank": "Your rank can't do that here.", "guild.leaveFirst": "Leave your guild first.", "guild.cantJoin": "That guild is full or the invite ran out.", "guild.asked": "Asked {guild}. If they say yes, you're in.",
  "guild.joined": "{name} joined the guild.", "guild.removed": "You're no longer in that guild.", "guild.level": "The guild is now a {title}", "guild.handOver": "Hand the guild to somebody else first.", "guild.chestFull": "Empty the chest first.",
  "guild.room.charter": "Charters are sold in Safe Rooms. Find one on the map.", "guild.room.upgrade": "Go to a Safe Room to work on the hall.", "guild.room.chest": "The chest opens in Safe Rooms.",
  "guild.leave.title": "Leave {guild}?", "guild.leave.text": "What you put in the chest and vault stays there.", "guild.leave.yes": "Leave", "guild.close.title": "Close {guild} for good?", "guild.close.text": "You're the last one here. The hall and the vault's gold are gone for good.", "guild.close.yes": "Close it",
  "guild.kick.title": "Remove {name}?", "guild.kick.text": "They leave the guild now. What they put in the chest stays.", "guild.kick.yes": "Remove", "guild.master.title": "Hand the guild to {name}?", "guild.master.text": "They run it from now on. You become an officer.", "guild.master.yes": "Hand over",
  "chest.slots": "{n} of {most} slots used", "chest.empty": "Empty. Somebody has to go first.", "chest.put": "Put something in", "chest.take": "Take", "chest.full": "The chest is full. Upgrade the Gear Racks.", "chest.gone": "Somebody just took that.", "chest.by": "From {name}", "chest.room": "Look all you like. To put in or take out, go to a Safe Room.",

  /* trades */
  "trade.title": "Trades", "trade.note": "Both sides see everything before anyone says yes.", "trade.start": "New trade", "trade.with": "Trade with", "trade.your": "You give", "trade.their": "You get", "trade.goldHint": "Gold", "trade.pick": "Pick up to {n} things", "trade.nothingToGive": "Nothing in your bag can be traded. Take gear off first.", "trade.fee": "Fee: {n} gold", "trade.noFee": "No fee",
  "trade.send": "Send offer", "trade.sendAnswer": "Send answer", "trade.answer": "Answer", "trade.decline": "Decline", "trade.yes": "Accept", "trade.stop": "Call it off", "trade.nothing": "Nothing", "trade.goldLine": "{n} gold", "trade.for": "Offers for you", "trade.wait": "Waiting", "trade.waitOpen": "Waiting for {name} to answer", "trade.waitBack": "Waiting for {name} to accept", "trade.history": "Done", "trade.none": "No trades going on.", "trade.offers": "{name} offers", "trade.answers": "{name} answered",
  "trade.friends": "You can only trade with friends.", "trade.empty": "Add something first.", "trade.tooMany": "You have {n} offers waiting. Call one off first.", "trade.gold": "You need {n} gold for that.", "trade.item": "That can't be handed over right now. If you're wearing it, take it off.", "trade.sent": "Offer sent to {name}.", "trade.answerSent": "Answer sent to {name}.", "trade.new": "{name} offers you a trade.", "trade.answered": "{name} answered your trade.", "trade.done": "Trade with {name} done.", "trade.off": "The trade with {name} was called off. Your things are back.",

  "item.copy": "That was an old copy of something you already gave away, so it's gone from your bag.",

  /* boards */
  "top.week": "This week", "top.friends": "Friends", "top.floor": "Deepest", "top.guilds": "Guilds", "top.points": "{n} show points", "top.renown": "{n} renown", "top.floorLine": "Floor {n}, level {lv}", "top.none": "Nobody's on the board yet. Rare chance.", "top.mine": "You: {n} this week", "top.ends": "New week in {time}", "top.how": "Show points come from fights, bosses, floors and achievements. The Top Ten get a Patron Box when the week ends.", "top.prize": "You finished last week at number {rank}", "top.claim": "Open",

  /* duels and party bosses. Buttons on the small card: under 9 letters */
  "person.duel": "Duel", "duel.asks": "{name} wants a duel", "duel.note": "Level {n}. Nobody loses health or gear.", "duel.yes": "Fight", "duel.no": "Not now", "duel.waiting": "Waiting for {name} to answer", "duel.stop": "Call off", "duel.refused": "{name} can't duel right now.", "duel.noAnswer": "{name} didn't answer. Try again when they're playing.", "duel.busy": "They're in the middle of a duel. Try again in a minute.", "duel.late": "That challenge has run out.",
  "duel.wait": "Waiting for {name}…", "duel.dodged": "Dodged", "duel.stunned": "Stunned: your next hit is weaker", "duel.win": "You win!", "duel.lose": "You lose", "duel.draw": "A draw!", "duel.quit": "You gave up", "duel.gone": "Signal lost",
  "duel.end.win": "{name} would like a rematch", "duel.end.left": "{name} gave up", "duel.end.lose": "{name} is already bowing", "duel.end.draw": "You and {name} fell over together", "duel.end.quit": "{name} takes this one", "duel.end.gone": "{name}'s phone went quiet. It doesn't count", "duel.got": "Duel: {got}", "duel.glory": "No more prizes today. That one was for the glory.", "duel.record": "Duels: you won {won}, they won {lost}",
  "raid.call": "{name} is fighting {boss}", "raid.level": "Level {n}. Join in from where you are.", "raid.join": "Join", "raid.no": "Not now", "raid.over": "That fight is over.", "raid.joined": "{name} joins in! It got tougher too", "raid.with": "With {names}", "raid.open": "Your party can join in", "raid.down": "{name} is out of the fight.", "raid.fell": "You're out, but your party can still finish it.", "raid.finished": "Your party beat {boss}. Your share: {got}",

  /* Fan Box votes */
  "vote.title": "Fan Box vote", "vote.for": "{name} needs your vote", "vote.left": "{time} left", "vote.mine": "Your fans are choosing", "vote.votes": "{n} votes", "vote.note": "When time is up, the box waits for you in a Safe Room. A tie, or no votes, and the show picks.", "vote.sealed": "Your {box} is ready. Open it in a Safe Room.", "vote.asks": "{name} needs your vote on a Fan Box.", "vote.thanks": "Vote counted.", "vote.closed": "That vote has closed.", "vote.choose": "Vote",
};
