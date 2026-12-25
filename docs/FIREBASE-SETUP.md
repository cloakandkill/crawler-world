# Setting up Firebase

Open `firebase/setup.html` in a browser: it has the six steps, links, and Copy buttons for the rules in short parts. The game works without Firebase, but friends, parties, guilds and online saves are off.

Crawler World has its **own** Firebase project, apart from EPIC's, so neither game can touch the other's players or use up its free limits.

## After changing a number marked RULES
1. `node tools/make_rules.mjs`
2. `node tools/make_setup_page.mjs`
3. `node tools/check_social.mjs`
4. Open `firebase/setup.html`, copy the parts into the [rules editor](https://console.firebase.google.com/project/_/firestore/rules), and tap **Publish**.

## Testing the rules
`tools/rules.test.mjs` runs over 200 allowed and refused cases against the Firebase emulator on a computer (needs Java 21, `firebase-tools@14`, `firebase` and `@firebase/rules-unit-testing`).

## If something doesn't work
| The game says | Do this |
|---|---|
| "...sign-in is turned off for this game" | Turn on that way to sign in (step 3) |
| "This website's address isn't allowed to sign in yet" | Add `cloakandkill.github.io` (step 4) |
| "That didn't work just now" on everything social | The rules are missing or old (step 6) |
