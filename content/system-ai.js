/* =====================================================================
   THE SYSTEM AI: its button, its menu and what it says about updates
                                                guide: docs/SYSTEM-AI.md
   The voice that heckles you all day (its remarks are in
   content/showrunner.js) with a button of its own. What changed in an
   update is not written here but in content/patch-notes/.

   Wherever there is a list of lines, one is picked at random. Add as many
   as you like, under 130 letters each.
     {n}      how many updates   {floor}  the floor's name
     {day}    which day          {days}   how many days the floor gives you
     {left}   days left after today
   Voice: a delighted, tactless producer. Deadpan, never swears, never
   mean about bodies. Our own words, always.
   ===================================================================== */
export default {
  button: 'System AI',            // under the eye at the bottom of the screen. Two short words at most

  /* ---------- the menu ---------- */
  menu: {
    title: 'System AI',
    /* what it says when you open it. `if` works like in achievements: floor, level, health (0 to 100), unread (updates), left (days) */
    hello: [
      { say: 'You pressed the eye. The eye felt that.' },
      { say: 'Yes? Be quick. I’m watching nine other people fall over.' },
      { say: 'Customer service. There’s no service. There’s barely a customer.' },
      { say: 'I run the dungeon, the lights and the applause. The rats run themselves.' },
      { say: 'You could be running from something. Instead you’re reading. Bold television.' },
      { say: 'There are changes you haven’t read. I wrote them slowly, for you.', if: { unread: '>=1' } },
      { say: 'Your health is in the red. I’ve told the audience not to get attached.', if: { health: '<=25' } },
      { say: 'Today is the last day on this floor. I’ve ordered a cake. It isn’t for you.', if: { left: 0 } },
    ],
    where: 'Where you are',       // the heading over the floor and the goal
    day: 'Day {day} of {days}',
    noGoal: 'Nothing to do. Explore',
    rows: {                       // [name, the small line under it]. Delete a row to take it off the menu
      goal: ['Your goal', null],                                   // the small line is the goal itself. Tap: the camera looks that way
      notes: ['Patch notes', 'What’s changed, newest first'],
      said: ['Past announcements', 'Everything I’ve said that you ignored'],
      show: ['The show', 'Viewers and achievements'],              // the screen behind the Viewer Count
      settings: ['Settings', 'Sound, timing, your hero, your account'],   // the Menu
    },
    unread: '{n} new',            // on the Patch notes row
  },

  /* ---------- a newer version is online ----------
     The button gets a small mark, and the menu a row at the top that reloads. Nothing ever covers the game */
  update: {
    mark: 'New',                  // the mark on the button. Four letters at most
    row: ['New version', 'Reload when it suits you. Your game is saved'],   // the row in the menu
    button: 'Reload',             // on that row
    note: 'A new version is ready. Tap System AI when it suits you',   // a short note on the map, only when nothing is going on. null = no note, just the mark
    noteSeconds: 4,
    calmSeconds: 5,               // it waits until nothing has happened for this long
    againMinutes: 30,             // and comes back this often. 0 = once
    lookMinutes: 3,               // how often the game looks for a new version
  },

  /* ---------- the patch notes screen ---------- */
  notes: {
    title: 'Patch notes',
    kinds: { new: 'New', changed: 'Changed', fixed: 'Fixed' },
    fresh: 'Unread',              // the mark on an update you haven't read
    open: 3,                      // this many are open when you come in (and every unread one, up to openMost). Tap a title to open or close one
    openMost: 6,
    page: 15,                     // how many are listed before "Older updates"
    older: 'Older updates',
    none: 'I can’t reach my notes. Come back with a better signal. Or a worse memory.',
    build: 'This is build {build}',
  },

  /* ---------- past announcements ---------- */
  said: {
    title: 'I said',
    keep: 40,                     // how many are remembered
    skip: ['idle', 'saferoom.left', 'gear.equipped', 'gear.tossed'],   // remarks after these events aren't worth keeping (events: docs/EVENTS.md)
    none: 'Nothing yet. I’m saving my voice.',
    icons: { say: 'eye', award: 'star', level: 'up', news: 'bell' },
  },

  /* ---------- the announcement after an update ----------
     Shown once, when nothing else is going on, to somebody who has played before */
  news: {
    on: true,                     // false: no announcement, only the number on the button
    afterSeconds: 4,              // how long after you start walking, at the least
    kick: 'System update',
    one: [                        // after one update that has no `say` of its own
      { say: 'I’ve changed something while you were out. You’re welcome. You’ll adjust.' },
      { say: 'A small improvement. To the dungeon. You’re still the same.' },
    ],
    many: [
      { say: '{n} updates since you last looked. I’ve been busy. You’ve been wherever that was.' },
      { say: 'You blinked. {n} updates. I’ve listed them in order of how recently I was right.' },
      { say: '{n} updates while you were gone. Nobody asked for you, but we kept your spot.' },
    ],
    lots: 8,                      // from this many updates on, one of these instead
    ages: [
      { say: 'You’re back! {n} updates! We’d started renting out your street.' },
      { say: '{n} updates. We redecorated. We had to. There were stains.' },
    ],
    most: 5,                      // how many titles (or lines, after a single update) it lists
    more: 'and {n} more',
    read: 'Patch notes',
    ok: 'Got it',
  },
};
