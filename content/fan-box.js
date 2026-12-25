/* =====================================================================
   FAN BOXES                                       guide: docs/SOCIAL.md
   Three things of one tier, and your friends vote on which one you get. The
   vote lasts votes.minutes (content/social.js). Then the box is sealed and
   waits with your other Loot Boxes: like all of them, it opens only on the
   bench in a Safe Room. With a tie, or no votes, the show picks.
   Fan Boxes only turn up once you have a friend to vote.

   earn: event name: every so many times. 1 = each time.
   tiers: chances (bigger = more often). All three things are that tier.
   youPick: the rare one. This share of the boxes of that tier lets YOU choose
     one of the three when you open it. With the chances here that's about one
     Fan Box in 40. In the books it happened once (docs/LOOT-ODDS.md).
   ===================================================================== */
export default {
  earn: { 'floor.cleared': 1, 'boss.beaten': 3, 'level.up': 5 },
  tiers: { bronze: 60, silver: 30, gold: 9, platinum: 1 },
  youPick: { bronze: 0, silver: .03, gold: .12, platinum: .5 },
  mostWaiting: 3,                 // more than this many unopened Fan Boxes don't pile up
  words: {                        // under the name of the box in your list of boxes, and on the screen where you choose
    voted: 'Your friends voted. No peeking',
    nobody: 'Nobody voted, so the show chose. The show was hungry',
    youPick: 'The rare one: you choose what’s in it',
    choose: 'Your fans say: you choose. Take one',
  },
};
