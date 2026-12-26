/* =====================================================================
   THE CUSTOMIZE SCREEN: tabs, colours, patterns, words.   guide: docs/CUSTOMIZE.md
   ===================================================================== */
export default {
  /* the big tabs and the small ones inside. `look` is where the camera goes: face, head, chest, body, legs, feet, hands, back */
  tabs: [
    { id: 'people', name: 'People', icon: 'people', parts: [['presets', 'Ready made', 'body'], ['saved', 'Saved looks', 'body']] },
    { id: 'body', name: 'Body', icon: 'body', parts: [['types', 'Build', 'body'], ['skin', 'Skin', 'head'], ['bodyFine', 'Fine tune', 'body']] },
    { id: 'face', name: 'Face', icon: 'face', parts: [['eye', 'Eyes', 'face'], ['brow', 'Brows', 'face'], ['mouth', 'Mouth', 'face'], ['nose', 'Nose', 'face'], ['jaw', 'Shape', 'face'], ['age', 'Age', 'face'], ['faceFine', 'Fine tune', 'face']] },
    { id: 'hair', name: 'Hair', icon: 'hair', parts: [['hair', 'Hair', 'head'], ['beard', 'Beard', 'face'], ['stubble', 'Stubble', 'face']] },
    { id: 'marks', name: 'Marks', icon: 'marks', parts: [['skinmarks', 'Skin', 'face'], ['scars', 'Scars', 'face'], ['today', 'Today', 'face'], ['paint', 'Paint', 'face'], ['tattoos', 'Tattoos', 'chest'], ['grime', 'Dirt', 'body']] },
    { id: 'clothes', name: 'Clothes', icon: 'top', parts: [['top', 'Top', 'chest'], ['over', 'Jacket', 'chest'], ['bottoms', 'Legs', 'legs'], ['shoes', 'Shoes', 'feet'], ['print', 'Print', 'chest']] },
    { id: 'extras', name: 'Extras', icon: 'hat', parts: [['hat', 'Hat', 'head'], ['eyewear', 'Face', 'face'], ['neck', 'Neck', 'chest'], ['hands', 'Hands', 'hands'], ['waist', 'Waist', 'waist'], ['back', 'Back', 'back']] },
  ],
  savedLooks: 18, undoSteps: 60,
  boxChance: .35,      // how often a Bronze box also has something to wear in it (each better tier adds .08)
  skins: ['#ffe4d0', '#ffd9bd', '#f6cba6', '#f1c29a', '#e8b48c', '#e0a878', '#d49a68', '#c98a5a', '#b87848', '#a4683c', '#8a5632', '#784828', '#6a422a', '#583420', '#462a1c', '#362018', '#f0b8a0', '#d8a088', '#b87a60', '#8a5a48', '#9ac46a', '#5a9a6a', '#6aa8c8', '#7a7ac0', '#b87ab8', '#c85a4a', '#a8a8b0', '#5a5a68'],
  hairColours: ['#120e12', '#1a1416', '#2a1a14', '#3a2418', '#4e3020', '#6e4630', '#8a5a34', '#a8703c', '#c98a4a', '#d8b060', '#ecd08a', '#f6e8c0', '#8a3a1e', '#b8481e', '#d8602a', '#e88a4a', '#5a5a60', '#8a8a90', '#b8b8bc', '#ecece8', '#e0307a', '#ff7ab0', '#c8202e', '#ff6a1a', '#ffc21a', '#9ad82a', '#2aa85a', '#2ad0c0', '#2a8ad8', '#2a3ac8', '#7a3ad8', '#b88af0'],
  eyeColours: ['#2a1a14', '#4a3020', '#6a4a2a', '#8a6232', '#a88a3a', '#7a8a3a', '#4a7a4a', '#3a9a6a', '#4a9aa0', '#5a9ad8', '#3a5ac8', '#8aa8b8', '#9a9aa4', '#7a4ac8', '#c83a8a', '#d8302a', '#ff8a1a', '#ffd23a', '#f0f0f0', '#1a1420'],
  lips: [null, '#c04a4a', '#a83248', '#7a2c3a', '#d86a7a', '#e8508a', '#b8203a', '#6a1a3a', '#c86a4a', '#8a4ac8', '#2a2a3a', '#3a8a8a'],
  colours: ['#ffffff', '#f1ead8', '#f1e2c0', '#c8b890', '#8a7a54', '#6a4426', '#3a2418', '#c8d0dc', '#8a929e', '#5a5a68', '#2a2832', '#120e14', '#ff9ab8', '#e8508a', '#ff2b84', '#b0202e', '#d8433c', '#ff6a1a', '#ff9a2a', '#ffc21a', '#ffe27a', '#ecff2e', '#9ad82a', '#2a7a4a', '#1e4e38', '#3dff8a', '#2ad0c0', '#23b5c8', '#8ac8f0', '#4a6a94', '#2a4a8a', '#2a3048', '#7a5cff', '#a467ff', '#7a4a94', '#4a2a5a'],
  tattooInks: ['#1c2438', '#120e14', '#1e4e38', '#7a1f2a', '#2a4a8a', '#5a2a7a', '#8a4a1e', '#f1ead8'],
  /* the numbers are the patterns in js/view/hero-mat.js */
  patterns: [[0, 'Plain'], [1, 'Stripes'], [2, 'Upright stripes'], [3, 'Pinstripe'], [4, 'Plaid'], [5, 'Checks'], [6, 'Dots'], [7, 'Camouflage'], [8, 'Leopard'], [9, 'Tie-dye'], [10, 'Argyle'], [11, 'Confetti'], [12, 'Zigzag'], [13, 'Flowers'], [14, 'Cracks'], [15, 'Fade'], [16, 'Splatter'], [17, 'Diamonds'], [18, 'Scales'], [19, 'Chain mail'], [20, 'Quilted']],
  words: {
    title: 'Your look', first: 'Who were you?', firstLine: 'Pick who was standing there when it happened. Or build your own.', go: 'That’s me', done: 'Done', edit: 'Change everything',
    earned: { achievement: 'Comes with an achievement: ', box: 'Can turn up in Loot Boxes: ', boxLine: ' or better' }, found: 'New to wear', saved: 'Saved', empty: 'Save this look', gone: 'Look deleted',
    gear: 'Gear from your Bag is hidden here so you can see your clothes', gearOn: 'Showing your gear',
  },
};
