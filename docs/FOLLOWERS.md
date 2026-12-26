# Followers

Viewers come and go. **Followers stay for good.** The number with the heart, top right, goes up while you play.
Everything is under `followers` in **`content/viewers.js`**.

- **How you gain them:** while the crowd is excited, part of it follows you, second by second. Close calls, bosses, ambushes, achievements: whatever brings viewers brings followers in the minutes after it.
- **What doesn't help:** standing about, walking faster, going down the stairs. Later days of a floor bring up to 8 times as many, because they bring more viewers ([the days](DAYS.md)).
- **What they do:** each adds a little to your steady audience, so Patron Boxes come sooner. At each mark there's an announcement, and at some a Patron Box, **once ever**.
- Heroes from before followers start with some, for the fights they've won and their best Viewer Count.

| I want to… | Do |
|---|---|
| have them come faster or slower | `perMinute` |
| make them matter more | `watching`, and `watchingMost` for the limit |
| add a mark, or change what it pays or says | a line in `marks`: `[followers, ['patron', 'bronze'] or null, 'what it says']`, smallest first |
| give an achievement for them | event `followers.mark` with `mark` ([Add an achievement](ADD-AN-ACHIEVEMENT.md)) |

In [devmode](DEVMODE.md): Hero > Followers. In code: `followers()` and `follow(n)` in `js/systems/show.js`.

## From the books, and what's ours
- **Books:** a show has views, followers, favorites and patrons. A follower has bookmarked your stream, a favorite wants to be told when you're on, a patron pays. The leads get theirs from Floor 2 and have hundreds of millions after one interview. (crawlerscookbook.com glossary; chapter-summaries.com, book 1, chapters 30 to 32.)
- **Ours:** followers from Floor 1, the marks and what they pay, the numbers. Favorites here are something else: friends who root for you ([Friends](SOCIAL.md)).
