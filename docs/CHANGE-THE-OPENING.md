# Change the opening

The opening is a list of steps in **`content/scenes/collapse.js`**, played from top to
bottom. Change a line, a number or the order, reload, then Menu > **Replay the opening**.

```js
{ do: 'say', line: 'Nice street. Really.', seconds: 4.2 },
{ do: 'look', tilt: .3, zoom: 23, turn: .03, seconds: 2.4 },
{ do: 'flatten', seconds: 7.5, fromMetres: 520, heave: 1.1 },
```

| `do` | What happens | Numbers |
|---|---|---|
| `say` | the Showrunner speaks | `line`, `seconds` |
| `look` | the camera moves | `tilt` 0 = along the street, 1.3 = from above · `zoom` small = close · `turn` how far round from your street's direction, 1 = full circle |
| `shake` | the ground trembles | `strong` 0 to 1 |
| `sky` | the sky changes to a look | `to` a name from `content/looks.js` |
| `flatten` | **the wave** | `seconds` to reach you · `fromMetres` where it starts · `heave` how high it lifts a house before the slam |
| `openEntrance` | the hole opens | `metres: [60, 200]` how far away · `elseBeside` if there's no safe spot |
| `teach` | a hint that waits for you | `until` `'near_entrance'` or `'entered'` |
| `wait` | nothing | `seconds` |

`with: true` plays a step together with the next one.

**Good to know**
- With live GPS it only starts once you're standing still. That stays: nobody should watch a
  show while crossing a road.
- Phones set to "reduce motion", or Menu > Less motion, get a gentle version: `calm`.
- The colours of the collapse are the look `collapse` in `content/looks.js`.
- The crowd-pleasing parts (cracks, dust, glowing edge) are in `js/map/surface.js` and `js/view/world.js`.

**A new scene** (for a boss, or the way into a floor): copy `collapse.js` under a new name,
add it to `SCENES` at the top of `js/rules/scene.js`, and give a floor
`rules: [{ use: 'scene', play: 'your_scene' }]`.
