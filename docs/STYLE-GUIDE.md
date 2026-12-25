# Style guide: what Crawler World looks like, and why

**In one line:** a loud gig poster for a deadly game show, told with a very straight face.

All the values live in one file, `content/theme.js`. Change one, reload, and every menu, popup, box and pin follows. Floor colours for the map are in `content/looks.js`.

## Where the mood came from
We looked at the feel of the *Dungeon Crawler Carl* covers, licensed art and fan art, then built our own thing with the same energy.

**Seen as pictures (Dec 25, 2026):** the hardcover covers of books 1 to 7, the deluxe edition cover, three graphic novel covers, the crowdfunded side-story banner, the licensed stickers, buttons, keychain and stationery, and fan pieces by three artists on Tumblr.
**Not seen:** the first self-published painted covers, most of the comic's variant covers and the tabletop game's inside art. Those pages refused to load, so nothing here claims to follow them.

**What we took:** mood only. **What we never take:** their art, characters, logo, lettering, slogans or layouts. No downloaded images are in this project; every shape is made by code or by `tools/models`.

## What we saw, and what we do with it
| What the art does | What we do |
|---|---|
| Black paper, one screaming ink per book | Black screens, one loud ink per floor (`pairs` in the theme) |
| One hot accent, mostly pink or acid yellow | One accent per floor. The show itself is always pink |
| Fat, uneven, hand-cut capitals that fill the page | `title` letters: huge, tilted, stacked, never thin |
| Specks, scratches and worn ink | `print.grit` over titles and panels |
| Flat colour, hard black shadows, print dots | Toon light with dots in the shade (`print.dots`), thick black line round characters |
| Starbursts, spotlights, a bright rim from an explosion | Starburst behind every achievement, spotlight on every box and boss |
| Rows of tiny repeated icons used as a score | Rows of little eyes for how closely the show is watching |
| Gore and doom played as merchandise | Jokes come from the words. Buttons and signs stay deadpan |
| Crowded, layered scenes round one calm face | One big thing in the middle, chaos round the edge, thumb space at the bottom |

## Rules of thumb
1. **Black first.** If a screen looks grey, it's wrong.
2. **Two inks a screen.** Loud for the thing to press, accent for the show. Everything else is bone on black.
3. **Big words are short.** Three words at most in `title` letters. Reading text is Barlow, never smaller than 13 px.
4. **Hard edges.** Shadows are solid and offset, not blurred. Corners are nearly square.
5. **One tilt.** Titles lean `print.tilt` degrees. Body text never leans.
6. **The normal world is the clean one.** Sunny, tidy, a little too nice. It makes the collapse land.
7. **Characters are ours.** New heroes and monsters get their own idea first; if one reminds you of a book character, change it.
8. **Crawlers are grown-ups.** Comic-cover proportions, black outline, flat shadows, one hot and one cold edge of light. Everyday clothes that
   look slept in, then found gear on top. [Heroes](HEROES.md) has the rest.

## Quick changes
- **Another floor colour:** add or edit a line in `pairs`, with two ink names.
- **Less gritty:** set `print.grit` and `print.dots` to 0.
- **New lettering:** drop a `.woff2` in `vendor/fonts`, add it to `css/fonts.css`, name it in `fonts`.
