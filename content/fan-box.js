/* =====================================================================
   FAN BOXES                                       guide: docs/SOCIAL.md
   Your friends pick one of three things for you. The vote lasts
   votes.minutes (content/social.js). With no votes, or a tie, you pick.
   Fan Boxes only turn up once you have a friend to vote.

   earn: event name: every so many times. 1 = each time.
   tiers: chances (bigger = more often). All three things are that tier.
   ===================================================================== */
export default {
  earn: { 'boss.beaten': 1, 'floor.cleared': 1, 'level.up': 3 },
  tiers: { silver: 6, gold: 3, platinum: 1 },
  mostWaiting: 3,                 // more than this many unopened Fan Boxes don't pile up
};
