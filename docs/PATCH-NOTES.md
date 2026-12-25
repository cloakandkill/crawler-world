# Patch notes

Every update has a small file of its own in **`content/patch-notes/`**. Because nobody shares a file, any number of
people can add notes at the same time.

## Add one
1. `node tools/new_note.mjs pets-and-pet-food` makes `content/patch-notes/<today>-pets-and-pet-food.js`.
2. Fill it in. Delete the lists you don't need.
3. Run `node tools/stamp_build.mjs`, then `node tools/check.mjs`, and push.

```js
export default {
  title: 'Food and drink',
  say: 'The kitchens are open. The health inspector is on the menu.',
  new: ['Safe Room keepers sell food and drink for gold. Tap the keeper.'],
  changed: ['…'],
  fixed: ['…'],
};
```

| Word | What it is |
|---|---|
| `title` | what the update is, in a few words (36 letters or fewer). With several updates at once, players only see the titles, so make it say something |
| `new`, `changed`, `fixed` | one plain line each, 140 letters or fewer |
| `say` | one line from the System AI, 130 letters or fewer. Optional |
| `hidden: true` | for an update no player would notice (tidying code, a tool). It needs only a title, and the game never shows it |
| `at` | only for writing down something old: `'2026-12-25 06:12'`, in UTC. A new note is dated by itself, with the build it goes out in |

**On GitHub with the pencil** works too: a note added or changed there shows up in the game after the
next push that ran `stamp_build.mjs`.

## How to write it
- For somebody who plays, not somebody who codes. What can I do now, and where do I tap? No file names.
- **The facts are plain and right, the jokes go in `say`.** Check each line against the game before you write it.
- Say what a change means: "With no stamina left you can't dodge", not "Adjusted stamina handling".
- The most useful line goes first.
- The voice of `say` is the same as in `content/showrunner.js`: delighted, tactless, deadpan. Always our own words.

## Good to know
- **Never rename or delete a note that is live.** Its file name is how a phone remembers it has seen it. Changing the words is fine;
  players aren't told twice.
- **A merge conflict** in `version.json`, `js/build.js` or `patch-notes.jsonl`: run `node tools/stamp_build.mjs` again. It writes all
  three from scratch.
- **See it as players do:** [`system.html`](../system.html), without playing.
- **The checker** complains when game files changed since the last push and no note came with them, when a note is half filled in, and
  when `patch-notes.jsonl` is behind the notes.

## How it works
`stamp_build.mjs` gathers the notes into `patch-notes.jsonl`, one line per update, each with the build it first went out in. That is the
only file the game loads. Don't edit it by hand. The shared code is `tools/notes.mjs`.
