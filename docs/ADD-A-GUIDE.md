# Add a guide, or a lesson

Guides teach, the Showrunner heckles. **`content/guides.js`** holds who they are and what they
teach. Maude Haltwhistle is on Floor 1, Norman Delve on Floor 2, Constance Billington on Floor 3.

## Change or add a lesson
A lesson is a short list of steps, and a step is one thing to say and one thing to do:

```js
{ id: 'snacks', name: 'Snacks', about: 'Eat before you fall over.', steps: [
  { say: 'You look peaky, love. There’s a cola in your bag.', goal: 'Drink a Flat Cola',
    glow: 'bag', until: 'snack.eaten' },
  { say: 'Better. Don’t ask what’s in it.' },
] },
```

| Word | Meaning |
|---|---|
| `say` | what the guide says. Under 30 words; if it needs more, make it two steps |
| `goal` | the to-do line at the top while the step waits |
| `point` | what the arrow in the room points at: `rest`, `keeper`, `boxes`, `bag`, `board`, `screens`, `exit` |
| `glow` | light up a button: `bag`, `boxes`, `viewers`, `menu`, `goal`, `stats` |
| `do` | set something up first: `{ spawn: 'grout_rat', level: 1, easy: true }` a practice monster outside the door (it can't beat you) · `{ give: ['adventurer', 'bronze'] }` a box |
| `outside` | this one is done on the street |
| `until` | the event ([EVENTS.md](EVENTS.md)) that finishes the step. Without it there's a Next button |
| `if` | facts that event must have |
| `already` | `'gear'`, `'box'`, `'points'`, `'visible'`, `'species'` or `'class'`: skip the step if that's done or answered |
| `screen`, `button` | opens a whole screen: `'species'` or `'class'` (`g.screens` in `js/game.js`). `button` is what its button says |
| `inFight` | said while you choose your first move |
| `choose` | a question with buttons: `{ set: 'visible', options: [['Yes', true], ['No', false]], after: { true: '…' } }`. The answer is kept in the settings under `set` |

On the lesson itself, `needs: 'players'` keeps it off until other players are live, and `must: true` keeps
"Skip" from skipping it.

Every lesson can be skipped, and asked for again by tapping the guide in any Safe Room on their floor. If
you walk out halfway, the guide waits; the to-do line says so. New lessons show up by themselves.

**A reload halfway** carries on from the same step, by itself. A fight you won stays won, a box from `do: { give }` comes once, and a step out on
the street goes on out there. Only a fight you were in the middle of starts over. The place is kept in `S.guide.at` as the lesson's `id` and the
step's number. Put a new step in front of others, and a player who was halfway through hears one line again.

## A new guide for a later floor
1. Copy `maude`, give it a new key, and set `floor`.
2. Change `name`, `about`, `colours` and the lines. `heckle` is what the Showrunner says when you
   first meet.
3. A new body: copy `norman` or `constance` in `tools/models/guides.py`; it is written to `models/guides/`. Until then,
   `model: 'maude'` with other colours works.

The guide is in every Safe Room of that floor, at the spot `guide` in
`content/safe-rooms.js`. Give each guide a job they had before all this: it does most of
the writing for you.
