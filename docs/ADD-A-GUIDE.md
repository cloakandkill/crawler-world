# Add a guide, or a lesson

Guides teach, the Showrunner heckles. **`content/guides.js`** holds who they are and what they
teach. Maude Haltwhistle is the one on Floor 1.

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
| `say` | what the guide says. Under 25 words; if it needs more, make it two steps |
| `goal` | the to-do line at the top while the step waits |
| `do` | set something up first: `{ spawn: 'grout_rat', level: 1, easy: true }` a practice monster (it can't beat you) · `{ give: ['adventurer', 'bronze'] }` a box · `{ point: 'safeRoom' }` arrow and camera point there (`safeRoom`, `stairwell`, `hall`, `monster`) |
| `glow` | light up a button: `bag`, `boxes`, `viewers`, `menu`, `goal`, `guide` |
| `until` | the event ([EVENTS.md](EVENTS.md)) that finishes the step. Without it there's a Next button |
| `if` | facts that event must have |
| `already` | `'gear'` or `'box'`: skip the step if you've done that before |
| `inFight` | said while you choose your first move |

Every lesson can be skipped, and asked for again: tap the guide's hall, the **Ask** button, the menu,
or ask in a Safe Room. New lessons show up there by themselves.

## A new guide for a later floor
1. Copy `maude`, give it a new key, and set `floor`.
2. Change `name`, `about`, `colours`, `hall.name` and the lines. `heckle` is what the Showrunner
   says when you first meet; `inRoom` is the small line in Safe Rooms.
3. A new body: copy the `maude` recipe in `tools/models/make_models.py`; it is written to `models/guides/`. Until then,
   `model: 'maude'` with other colours works.

The hall stands where you came down. Give each guide a job they had before all this: it does most of
the writing for you.
