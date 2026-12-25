# Add an achievement

Copy one in `content/achievements.js`:

```js
{ id: 'early_lunch', name: 'Early Lunch', about: 'Eat three snacks.', when: 'snack.eaten', count: 3,
  box: ['adventurer', 'bronze'], icon: 'can',
  say: 'Mid-dungeon. With their hands. We’re keeping that in.' },
```

- `when` is an event from [EVENTS.md](EVENTS.md).
- `if` narrows it down with the event's facts: `if: { weapon: 'bin_lid_discus', turns: '<=3' }`.
- `count` is how often it must happen; leave it out for once.
- `about` shows in the list before you have it, so say plainly what to do.
- `say` is the Showrunner's line. Under 130 letters, deadpan, and about what you *did*,
  never about how somebody looks.
- `box` is nearly always Bronze: Silver takes a plan or a lot of nerve, Gold hardly anybody gets ([Loot odds](LOOT-ODDS.md)).
  For a joke instead of a box, write `reward: 'Your reward is stairs.'` in its place. The books do that a lot.
- `icon` is a name from `js/ui/icons.js`.

Reward nerve and silliness, not danger: nothing for speed, for distance in a rush, for playing at
night, or for going somewhere in the real world.

## The Viewer Count: `content/viewers.js`
A steady audience (level and achievements) plus excitement that halves every ten minutes of play.
`excitement` says how much each event brings, `patronBoxAt` when a Patron Box arrives.
