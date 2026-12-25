# Guilds

Settings: `content/guilds.js`. Words: `content/social-text.js` (the lines starting with `guild.` and `chest.`). Logic: `js/social/guild.js`.

## How a guild works

1. **Charter.** Somebody buys one in a Safe Room (`charter.gold`, from level `charter.level`), picks a name, a motto and a crest, and becomes guildmaster.
2. **Members.** Friends are invited, or find the guild by name and ask. There is room for 10, and more with the Bunk Room. You can be in one guild at a time.
3. **Vault.** Members give gold. It can only be spent on the hall, so nobody can take it out.
4. **Hall.** Upgrades help every member, wherever they play.
5. **Chest.** Put gear in for others to use.
6. **Renown.** Playing earns it for the guild (`renown.points`), up to a daily limit each. Renown sets the guild's level and its place on the weekly board.
7. **Contract.** One shared goal a week. Everyone who added to it can collect the reward.

## Ranks

| | Member | Officer | Guildmaster |
|---|---|---|---|
| Chat, give gold, put things in the chest | ✓ | ✓ | ✓ |
| Take your own things back out | ✓ | ✓ | ✓ |
| Invite and let people in | the guildmaster decides | the guildmaster decides | ✓ |
| Take other things from the chest | the guildmaster decides | the guildmaster decides | ✓ |
| Spend the vault | the guildmaster decides | the guildmaster decides | ✓ |
| Remove members of a lower rank | | ✓ | ✓ |
| Ranks, titles, name, motto, crest | | | ✓ |

`permissions` sets where a new guild starts. The names of the ranks are yours to change; the numbers 1 to 3 are not.

## Adding a hall upgrade

Copy a line in `upgrades`:
```js
{ id: "kennel", icon: "star", name: "Kennel", price: 350, most: 3, perk: { xp: 0.02 }, text: "2% more experience at each level." },
```
- `price` is for level 1. Level 2 costs twice as much, level 3 three times.
- `perk` can be `xp`, `gold`, `heal` or `viewers`. A new kind of perk also needs a line in the game that reads `SOC.perks()`.
- `icon`: bunks, racks, yard, coins, cross, camera, star, crown, sword, chest. New ones go in `js/social/art.js`.
- Then run `node tools/make_rules.mjs` and publish the rules. Until you do, Firebase refuses to sell the new upgrade.

**Changing a price** works the same way. **Taking one out:** guilds that own it lose the perk, and the gold isn't given back.

## Adding a contract

```js
{ id: "floors", event: "floor.cleared", n: 5, text: "Clear {n} floors between you", reward: { box: "patron", tier: "gold" } },
```
Contracts take turns, one a week, in the order of the list.

## Adding a crest

Add a name to `crests.icons`, and a drawing with the same name in `CREST` in `js/social/art.js` (a 64 by 72 square, the icon between 14 and 50).

## Later floors

Faction Wars (Floor 9) can use the guild's members, ranks and renown as they are. It needs one more collection for held squares.
