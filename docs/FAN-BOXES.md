# Fan Boxes: the universe votes

Everybody watching votes on what a crawler gets. Three things stand for election: one you **need**, one that **trolls** you and
one on a **whim**. They're chosen by how the player is really doing at the moment the box is opened, and the System AI says why
this one won. No friend has to vote or turn up. Like every Loot Box it opens only in a Safe Room.

**Try it without playing: [`fan.html`](../fan.html).** Pick who you are ("nearly dead", "nothing to eat" …) and a tier, then open one, twelve at once, or look
at all the junk. After a change: `node tools/check.mjs fan` (three seconds) opens 15,000 for ten very different players and prints what each one gets.

## Change it: `content/fan-box.js`
| I want to… | Change |
|---|---|
| more or fewer Fan Boxes | `earn`: 1 = every time, 4 = every fourth |
| kinder or meaner voters | `moods`, for each tier |
| better boxes | `tiers`: the chances |
| more things out of a good box | `prizes`: Gold gives two of the three, Platinum all |
| choosing your own more often | `youPick`. Now about 1 box in 40 |
| what the screen says | `words` |

## Add something the universe can vote for
One line in `needs`, `trolls` or `whims`:
```js
{ id: 'poor', when: { gold: '<=60' }, weight: 3, gives: { odd: ['loyalty_card', 'participation'] },
  why: ['You’ve got {gold} gold. A lot of very rich people found that very funny.'] },
```
| Word | What |
|---|---|
| `when` | who it's for. Leave it out and it's for everybody |
| `weight` | how often it stands, next to the others that fit. 1 if you leave it out |
| `gives` | `snack` (food, drink, potions; `n` how many), `gear` (a place, with `powers` and `catches` if you like), `look` (clothes for Customize), or `odd` (junk) |
| `why` | what the System AI says, 130 letters at most. One is picked at random |

**What `when` can ask, and `{words}` can say:** `health`, `stamina`, `mana` (in %), `meals` (things in the bag that heal), `gold`, `level`, `floor`,
`empty` (places with no armor), `armed`, `weaponBehind` (levels the weapon is behind), `won`, `lost`, `streak`, `justLost`, `justFled` (in the last three hours),
`monster` (who beat you last), `sneaky`, `catches` (drawbacks worn), `oddments`, `species`, `class`. Lines can also say `{place}` and `{share}`.
Conditions look like `'<=40'`, `'>=3'`, `true`, or a value. A new word is one line in `FACTS`, `js/systems/fan.js`.

- Gear in `needs` is always better than what the player wears there. If nothing is, another line stands instead.
- Clothes are only ones they don't have yet. When they have them all, another line stands instead.
- A good troll knows something about you. "You came in on 20% health, so here's a wet leaf" beats a random leaf.

## Add junk: `content/oddments.js`
```js
whistle: { name: 'Whistle, Do Not Blow', icon: 'bell', colour: '#ff2b84', gold: 3, verb: 'Blow it',
  about: 'It says so on the side. In four alphabets.',
  use: ['You blow it. Far away, something blows one back.', 'Peep. That was all of it.'] },
```
It then turns up in Fan Boxes and in the Bag's tab **Odd things**, where players use it (nothing happens, that's the point) or sell it. `rare: true` makes it
five times rarer. Icons are the names in `js/ui/icons.js`. **Never rename or delete an id**: somebody may own one.

## For code
| Where | What |
|---|---|
| `js/systems/fan.js` | `vote(tier)` makes the three candidates, `startFans()` hands boxes out, `FACTS` knows the player |
| `js/systems/loot.js` | `voted(box)`: the vote is made once, when the box is opened, and kept on the box. `openBox` hands it over |
| `js/systems/oddments.js` | `add`, `sell`, `use`. Kept in `S.ext.oddments` |
| `js/ui/fan.js` | the count and the cards · `js/ui/oddments.js`: the tab in the Bag |
| `js/dev/fan-people.js` | the ten pretend players |

Until December 26, 2026 friends voted. Boxes from then keep what they held (`holds`), and a vote that was still running came out as a normal Fan Box.
The Firebase rules still have a part about votes. Nothing uses it.
