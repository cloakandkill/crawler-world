/* =====================================================================
   SAFE ROOMS                                  guide: docs/ADD-A-SAFE-ROOM.md
   When the streets went down, a few places stayed standing. A hob moved
   into each one and put the kettle on. The door on the map takes you into
   one of these rooms; which one a door leads to never changes.

   floors   where it can appear · weight  how often (bigger = more often)
   first    this floor's own room: behind three times as many doors. true = every floor that has none
   settlement: true  only behind a settlement's gate (js/rules/settlements.js)
   size     [width, depth] in steps (a hero is about one wide)
   floor    pattern: 'checks', 'tiles', 'planks', 'lino', 'concrete' or
            'carpet', and two colours
   walls    colour, a band along the bottom, and a trim line
   sign     the neon on the back wall: words and colour
   light    lamp colour and how bright · glow  colour of the corners
   special  what the third television is showing
   keeper   the hob who runs it: name, where [x, z], `up` = how high the
            box they stand on is, colours, lines (small talk), and `gives`, the snack you get once a day. What they
            sell and say while selling: content/food.js
   guide    where the floor's game guide stands · start  where you come in
   things   the furniture. `use` is a file in models/rooms, `at` [x, z]
            (0, 0 is the middle, z grows towards you), `turn` in quarter
            turns, `size`, and colours main / accent / accent2. A `job`
            makes it do something:
              exit  boxes  rest  screens  bag  wardrobe  board  door  backstage
            Every room needs exit, boxes, rest, board and backstage (the checker looks).
   ===================================================================== */
export const HOBS = 'Hobs are small, hairy and house-proud. Nobody hired them. They came with the buildings.';
export default {
  fish_supper: {
    name: 'The Last Fish Supper', special: 'COD', about: 'A chip shop. The fryers never went cold.', floors: [1, 2, 3], weight: 3, first: true, size: [10, 13.4],
    floor: { pattern: 'checks', a: '#23303f', b: '#e8ddc4' }, walls: { colour: '#2f6f86', band: '#f2e3c2', trim: '#ff6d1f' }, sign: { text: 'Last Fish Supper', colour: '#ffb71a' }, light: { colour: '#ffe2b0', bright: 1 }, glow: '#ff6d1f',
    keeper: { name: 'Batterby', at: [-1.3, -5.6], up: .55, colours: { body_c: '#c98f6a', belly: '#f6dfb8', accent: '#ff6d1f', extra: '#fff2d2', eye: '#3a2a1a' }, gives: 'flat_cola',
      lines: ['Salt? Vinegar? Existential dread? The first two are free.', 'We’re out of haddock. We’re out of most of the sea, to be fair.', 'Sit down before you fall down. House rule.', 'You’ve got a bit of monster on your sleeve, dear.'], give: 'Here. It’s flat, but it’s cold. One a day, I’m not made of cola.' },
    guide: [1.3, -2.7], start: [3.2, 4.4],
    things: [
      { use: 'counter', at: [-1.7, -4.5], main: '#23a5b8', accent: '#ff2b84' }, { use: 'screens', job: 'screens', at: [3.3, -5.4], turn: -.25, main: '#8a5a34' }, { use: 'booth', job: 'rest', at: [-2.7, -.7], accent: '#ff2b84', main: '#23a5b8' }, { use: 'jukebox', at: [4.35, -2.2], turn: -.9, main: '#7a3ad8' },
      { use: 'box_bench', job: 'boxes', at: [2.7, 1.1], turn: -.12, accent: '#ffb71a' }, { use: 'lockers', job: 'wardrobe', at: [-4.4, 2.2], turn: 1, main: '#23a5b8', accent: '#ff6d1f' }, { use: 'backstage', job: 'backstage', at: [4.78, -0.35], turn: -1 }, { use: 'board', job: 'board', at: [-3.1, 4.6], turn: .75 }, { use: 'exit', job: 'exit', at: [4.75, 4.4], turn: -1, main: '#d8433c' }, { use: 'door', job: 'door', at: [-4.8, -3.0], turn: 1 }, { use: 'plant', at: [4.2, 6.0] },
    ],
  },
  spin_cycle: {
    name: 'Spin Cycle', special: 'SOCKS', about: 'An all-night launderette. Warm, humming, one sock short.', floors: [1, 2, 4], weight: 3, size: [10, 13],
    floor: { pattern: 'tiles', a: '#d6ecec', b: '#a9d3d6' }, walls: { colour: '#f0b8c8', band: '#fff2d2', trim: '#23a5b8' }, sign: { text: 'Spin Cycle', colour: '#23e5e8' }, light: { colour: '#f4ecff', bright: .8 }, glow: '#23e5e8',
    keeper: { name: 'Lint', at: [2.9, -3.7], colours: { body_c: '#b9a8d8', belly: '#f4ecff', accent: '#23e5e8', extra: '#ffffff', eye: '#2a2040' }, gives: 'flat_cola',
      lines: ['I’ve got four hundred single socks and one theory.', 'Whatever that stain is, I can get it out. Not out of you. Out of the shirt.', 'Forty degrees, gentle spin. The machine, I mean. And you, if you ask nicely.', 'Nobody hits anybody in here. It upsets the machines.'], give: 'Found it in a pocket. Finders sharers.' },
    guide: [-.9, -2.5], start: [3.1, 4.2],
    things: [
      { use: 'washer', at: [-4.1, -5.6] }, { use: 'washer', at: [-2.65, -5.6], accent: '#ff2b84' }, { use: 'washer', at: [-1.2, -5.6] }, { use: 'washer', at: [.25, -5.6], accent: '#ffb71a' }, { use: 'washer', at: [-4.3, -3.6], turn: 1 }, { use: 'washer', at: [-4.3, -2.1], turn: 1, accent: '#ff2b84' },
      { use: 'screens', job: 'screens', at: [3.6, -5.5], turn: -.25, main: '#fff2d2' }, { use: 'basket', at: [1.6, -3.9], main: '#ff2b84' }, { use: 'vending', at: [1.72, -5.75], main: '#ff2b84', accent: '#23e5e8' }, { use: 'trolley', at: [2.9, -2.72], main: '#fff2d2', accent: '#23a5b8' }, { use: 'seats', job: 'rest', at: [-1.9, .6], main: '#23a5b8', accent: '#ff2b84' }, { use: 'box_bench', job: 'boxes', at: [3.2, .9], turn: -.4, accent: '#23e5e8' },
      { use: 'lockers', job: 'wardrobe', at: [-4.4, 2.6], turn: 1, main: '#ff2b84', accent: '#23a5b8' }, { use: 'backstage', job: 'backstage', at: [-4.78, -0.3], turn: 1, main: '#23a5b8', accent: '#ff2b84' }, { use: 'board', job: 'board', at: [-2.9, 4.6], turn: .7 }, { use: 'exit', job: 'exit', at: [4.75, 4.2], turn: -1, main: '#23a5b8' }, { use: 'door', job: 'door', at: [4.8, -2.0], turn: -1 }, { use: 'plant', at: [.4, 5.4], accent: '#a464ff' },
    ],
  },
  bay_nine: {
    name: 'Bay Nine', special: 'DELAYED', about: 'A coach station waiting room. The coach is delayed. It has been delayed since the collapse.', floors: [1, 2, 4], weight: 2, size: [10, 13.6],
    floor: { pattern: 'lino', a: '#6f6a86', b: '#8f8aa3' }, walls: { colour: '#5a4a7a', band: '#ffb71a', trim: '#0c080d' }, sign: { text: 'Bay 9', colour: '#ecff2e' }, light: { colour: '#fff0c8', bright: .95 }, glow: '#ffb71a',
    keeper: { name: 'Norris Platform', at: [-2.2, -4.95], up: .4, colours: { body_c: '#7a8aa8', belly: '#dfe8f4', accent: '#ffb71a', extra: '#3a5aa8', eye: '#1a2030' }, gives: 'flat_cola',
      lines: ['The nine-fifteen will be arriving. I’m not allowed to say on which planet.', 'Please keep your belongings with you. Someone keeps eating the belongings.', 'You can wait here as long as you like. Everyone does.', 'Mind the gap. It’s new. It’s where the road was.'], give: 'Complimentary refreshment, on account of the delay.' },
    guide: [2.2, -3.4], start: [3.1, 4.6],
    things: [
      { use: 'kiosk', at: [-2.2, -4.8], main: '#3a5aa8', accent: '#ffb71a' }, { use: 'screens', job: 'screens', at: [2.9, -5.8], main: '#3a5aa8' }, { use: 'seats', at: [-2.5, -1.7], main: '#ffb71a', accent: '#3a5aa8' }, { use: 'seats', job: 'rest', at: [-2.5, .5], main: '#ffb71a', accent: '#3a5aa8' }, { use: 'suitcases', at: [4.1, -4.5], turn: -.9, size: .9, main: '#8a5a34', accent: '#ff2b84', accent2: '#23a5b8' },
      { use: 'box_bench', job: 'boxes', at: [3.1, 1.2], turn: -.35, accent: '#ecff2e' }, { use: 'lockers', job: 'wardrobe', at: [-4.4, 3.0], turn: 1, main: '#3a5aa8', accent: '#ffb71a' }, { use: 'backstage', job: 'backstage', at: [-4.78, -3.6], turn: 1, main: '#3a5aa8' }, { use: 'board', job: 'board', at: [-2.4, 5.1], turn: .55 }, { use: 'exit', job: 'exit', at: [4.75, 4.6], turn: -1, main: '#3a5aa8' }, { use: 'door', job: 'door', at: [4.8, -2.4], turn: -1 }, { use: 'plant', at: [4.2, 6.2] },
    ],
  },
  shelter_b: {
    name: 'Shelter B', special: 'STEW', about: 'A storm shelter under a school. Tins, camp beds and a pot that is always on.', floors: [2, 3, 5], weight: 3, first: 2, size: [10, 13],
    floor: { pattern: 'concrete', a: '#4a4658', b: '#5c586c' }, walls: { colour: '#3f4a5a', band: '#7a8f4a', trim: '#ffb71a' }, sign: { text: 'Shelter B', colour: '#3dff8a' }, light: { colour: '#ffd9a0', bright: .85 }, glow: '#ff8a3c',
    keeper: { name: 'Mrs. Tinnock', at: [1.0, -4.3], colours: { body_c: '#8f9a78', belly: '#e8e6c0', accent: '#7a8f4a', extra: '#d8a86a', eye: '#2a2a1a' }, gives: 'flat_cola',
      lines: ['There’s stew. Don’t ask it questions.', 'I counted the tins again. Still the same tins. Very restful.', 'Boots off the blankets. I don’t care what’s outside.', 'It was built for storms. We had to stretch the definition.'], give: 'Best before nineteen-something. It’s fine. Mostly.' },
    guide: [-.6, -2.0], start: [3.1, 4.2],
    things: [
      { use: 'shelf', at: [-3.4, -5.9], main: '#d8433c', accent: '#ffb71a', accent2: '#23a5b8' }, { use: 'shelf', at: [-.9, -5.9], main: '#7a8f4a', accent: '#ff6d1f', accent2: '#fff2d2' }, { use: 'stove', at: [2.2, -4.0] }, { use: 'trolley', at: [1.0, -3.22], size: .8, main: '#d8a86a', accent: '#7a8f4a' }, { use: 'screens', job: 'screens', at: [3.7, -5.5], turn: -.25, main: '#7a8f4a' }, { use: 'cot', job: 'rest', at: [-4.0, -2.4], main: '#7a8f4a' }, { use: 'cot', at: [-4.0, .5], main: '#a83246' },
      { use: 'box_bench', job: 'boxes', at: [3.1, .6], turn: -.3, accent: '#3dff8a' }, { use: 'lockers', job: 'wardrobe', at: [-4.4, 3.2], turn: 1, main: '#5c6a7a', accent: '#7a8f4a' }, { use: 'backstage', job: 'backstage', at: [-4.78, -4.6], turn: 1, main: '#5c7a3a' }, { use: 'board', job: 'board', at: [-2.4, 5.0], turn: .6 }, { use: 'exit', job: 'exit', at: [4.75, 4.2], turn: -1, main: '#7a8f4a' }, { use: 'door', job: 'door', at: [4.8, -2.2], turn: -1 },
    ],
  },
  gutter_lanes: {
    name: 'Gutter Lanes', special: 'STRIKE!', about: 'A bowling alley. Two lanes, no witnesses, somebody else’s shoes.', floors: [2, 3, 6], weight: 2, size: [10.4, 15],
    floor: { pattern: 'carpet', a: '#2a1a4a', b: '#ff2b84' }, walls: { colour: '#3a1f5a', band: '#23e5e8', trim: '#ecff2e' }, sign: { text: 'Gutter Lanes', colour: '#ff2b84' }, light: { colour: '#e8d0ff', bright: .9 }, glow: '#a464ff',
    keeper: { name: 'Skittle', at: [3.3, -3.0], colours: { body_c: '#e07aa8', belly: '#ffe4ee', accent: '#ff2b84', extra: '#ecff2e', eye: '#3a1030' }, gives: 'flat_cola',
      lines: ['What size are your feet? Wrong. We only have nines.', 'You can’t hit monsters in here, but you can hit pins. It’s legal and it’s loud.', 'The ball comes back. That’s more than I can say for most customers.', 'Lane three is closed. Lane three knows what it did.'], give: 'On the house. The house is on a hole, but still.' },
    guide: [-1.2, .1], start: [3.4, 5.4],
    things: [
      { use: 'lane', at: [-3.4, -2.6], main: '#7a3ad8' }, { use: 'lane', at: [-.6, -3.4], main: '#ff2b84', accent: '#23e5e8' }, { use: 'ballrack', at: [2.6, -.6], turn: -.2 }, { use: 'trolley', at: [3.3, -1.97], main: '#ecff2e', accent: '#ff2b84' }, { use: 'screens', job: 'screens', at: [3.6, -6.2], turn: -.25, main: '#7a3ad8' }, { use: 'booth', job: 'rest', at: [-2.3, 3.0], accent: '#a464ff', main: '#ecff2e' },
      { use: 'box_bench', job: 'boxes', at: [3.3, 2.0], turn: -.3, accent: '#ff2b84' }, { use: 'lockers', job: 'wardrobe', at: [4.55, .2], turn: -1, main: '#7a3ad8', accent: '#23e5e8' }, { use: 'backstage', job: 'backstage', at: [-4.98, 4.4], turn: 1, main: '#7a3ad8', accent: '#ecff2e' }, { use: 'board', job: 'board', at: [-2.5, 6.2], turn: .45 }, { use: 'exit', job: 'exit', at: [4.95, 5.4], turn: -1, main: '#7a3ad8' }, { use: 'door', job: 'door', at: [5.0, -4.6], turn: -1 },
    ],
  },
  careers_day: {
    name: 'Careers Day', special: 'JOBS', about: 'A school hall. The stands are still up. Nobody told them it was cancelled.', floors: [3], weight: 1, first: 3, size: [10.4, 13.6],
    floor: { pattern: 'planks', a: '#b8783a', b: '#c98a4a' }, walls: { colour: '#3a7a8a', band: '#fff2d2', trim: '#ff2b84' }, sign: { text: 'Careers Day', colour: '#ff2b84' }, light: { colour: '#fff0d8', bright: 1 }, glow: '#ff2b84',
    keeper: { name: 'Mr. Dibble', at: [-.8, -4.7], colours: { body_c: '#a88a6a', belly: '#f0e0c0', accent: '#3a7a8a', extra: '#ecff2e', eye: '#2a2018' }, gives: 'flat_cola',
      lines: ['I’m the caretaker. I took care of it. Look, it’s still here.', 'No outdoor shoes on the hall floor. All right. No outdoor claws, then.', 'I was told there’d be two hundred of them and a buffet. There’s you.', 'The armed forces stand is closed. They’ve all been eaten.'], give: 'It was for the buffet. You’re the buffet now. I mean, you’re the guests.' },
    guide: [.6, -2.3], start: [3.3, 4.6],
    things: [
      { use: 'kiosk', at: [-3.0, -4.4], main: '#ff2b84', accent: '#fff2d2' }, { use: 'trolley', at: [-.8, -3.6], main: '#fff2d2', accent: '#ff6d1f' }, { use: 'screens', job: 'screens', at: [3.6, -5.6], turn: -.25, main: '#3a7a8a' }, { use: 'shelf', at: [1.2, -6.2], main: '#ff2b84', accent: '#ecff2e', accent2: '#3a7a8a' }, { use: 'seats', job: 'rest', at: [-2.6, -.6], main: '#ff6d1f', accent: '#3a7a8a' }, { use: 'seats', at: [-2.6, 1.6], main: '#3a7a8a', accent: '#ff6d1f' },
      { use: 'box_bench', job: 'boxes', at: [3.3, 1.0], turn: -.35, accent: '#ff2b84' }, { use: 'lockers', job: 'wardrobe', at: [-4.5, 3.8], turn: 1, main: '#3a7a8a', accent: '#ff2b84' }, { use: 'backstage', job: 'backstage', at: [-4.98, -2.3], turn: 1 }, { use: 'board', job: 'board', at: [-2.2, 5.3], turn: .5 }, { use: 'exit', job: 'exit', at: [4.95, 4.6], turn: -1, main: '#ff2b84' }, { use: 'door', job: 'door', at: [5.0, -2.2], turn: -1 }, { use: 'plant', at: [4.4, 6.2], accent: '#ecff2e' },
    ],
  },
  last_orders: {
    name: 'Last Orders', special: 'DARTS', about: 'The pub inside every settlement. It’s been last orders since the collapse. Nobody’s left.', floors: [3], settlement: true, size: [10.4, 13.8],
    floor: { pattern: 'carpet', a: '#5a1f2c', b: '#c98a3a' }, walls: { colour: '#4a2e22', band: '#8a5a34', trim: '#ffb71a' }, sign: { text: 'Last Orders', colour: '#ffb71a' }, light: { colour: '#ffd08a', bright: .95 }, glow: '#ffb71a',
    keeper: { name: 'Mags', at: [-1.2, -5.8], up: .55, colours: { body_c: '#b86a4a', belly: '#f8d8b0', accent: '#5a1f2c', extra: '#ffb71a', eye: '#2a1810' }, gives: 'flat_cola',
      lines: ['What’ll it be? For years it was only cola. Then I found the kitchen.', 'We’ve a quiz on Thursdays. Nobody knows when Thursday is. That’s question one.', 'Don’t mind the guard. He came in once. We had to replace the doorway.', 'You’re in his seat. It’s all right. He’s not coming back for it.'], give: 'On the slate. I’ve lost the slate. On the house, then.' },
    guide: [1.5, -2.6], start: [3.3, 4.8],
    things: [
      { use: 'counter', at: [-1.6, -4.7], main: '#8a5a34', accent: '#ffb71a' }, { use: 'jukebox', at: [4.5, -2.4], turn: -.9, main: '#a83246' }, { use: 'screens', job: 'screens', at: [3.5, -5.8], turn: -.25, main: '#8a5a34' }, { use: 'booth', job: 'rest', at: [-2.8, -.7], accent: '#a83246', main: '#ffb71a' }, { use: 'booth', at: [-2.8, 2.3], accent: '#2f6f4a', main: '#ffb71a' },
      { use: 'box_bench', job: 'boxes', at: [3.0, 1.1], turn: -.2, accent: '#ffb71a' }, { use: 'lockers', job: 'wardrobe', at: [-4.5, 4.9], turn: 1, main: '#8a5a34', accent: '#a83246' }, { use: 'backstage', job: 'backstage', at: [4.98, -0.35], turn: -1 }, { use: 'board', job: 'board', at: [-1.2, 5.9], turn: .35 }, { use: 'exit', job: 'exit', at: [4.95, 4.7], turn: -1, main: '#2f6f4a' }, { use: 'door', job: 'door', at: [-5.0, -3.4], turn: 1 }, { use: 'plant', at: [4.4, 6.3], accent: '#a83246' },
    ],
  },
};
