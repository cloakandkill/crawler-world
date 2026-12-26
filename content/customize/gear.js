/* =====================================================================
   GEAR AS CLOTHES: what armour looks like when it is worn.
   guide: docs/HEROES.md, "Gear as clothes"

   An item in content/items.js says what it wears with one line:
     garment: { shape: 'gear_breastplate', colours: ['tier', '#8a2a3a', '#3a3444'] }
   shape     any name below, or any `part` of content/customize/wardrobe.js
   colours   [the armour itself, edges and straps, padding or shirt under it]
             '#rrggbb', or a word: tier = the metal of its tier, dark = the
             tier's dark colour, glow = its bright one, main = the item's own
             `main`. Leave the list out to get the colours written below
   p, pc     a pattern (numbers: content/customize/screen.js) and its colour
   hides     more of the player's own things to take off: ['neck', 'waist']
   print, backPrint    a drawing from content/customize/marks.js
   Only a shape? garment: 'gear_mail' is enough.
   ===================================================================== */
export default {
  /* worn gear takes these off the player: their own clothes come back when it does */
  replaces: { head: ['hat'], body: ['over', 'top'], back: ['back'], hands: ['hands'], legs: ['bottoms'], feet: ['shoes'], neck: ['neck'], waist: ['waist'], face: ['eyewear'] },
  /* armour that says nothing about its looks wears this. First by its `icon`, then by its slot.
     Head, back and hands use the item's `model` first, if it has one */
  otherwise: { plate: 'gear_breastplate', tape: 'gear_tape', cape: 'gear_furcloak', head: 'hat_viking', body: 'gear_leather', back: 'gear_furcloak', hands: 'gear_studded', legs: 'gear_legleather', feet: 'gear_furboots', neck: 'neck_scarf', waist: 'waist_belt', face: 'eyewear_goggles' },
  shapes: {
    /* ---------- chest: replaces the shirt and the jacket ---------- */
    gear_breastplate: { slot: 'body', name: 'Breastplate, shoulder and hip plates', colours: ['tier', 'dark', '#3a3444'] },
    gear_scale:       { slot: 'body', name: 'Scale armour with a leather hem', colours: ['tier', '#6a3a2a', '#3a3444'], p: 18, pc: '#2a2434' },
    gear_mail:        { slot: 'body', name: 'Chain mail to the thighs', colours: ['#9aa2b4', 'tier', '#5a3a2a'], p: 19, pc: '#4a5064' },
    gear_leather:     { slot: 'body', name: 'Laced leather jerkin', colours: ['#8a4f2c', '#4a2a1c', '#d8c8a0'] },
    gear_jacket:      { slot: 'body', name: 'Tough jacket with plates', colours: ['#5a3428', 'tier', '#c8b890'] },
    gear_quilt:       { slot: 'body', name: 'Quilted, buttoned coat', colours: ['#a8432e', '#4a2a1c', 'tier'], p: 20, pc: '#5a1f1a' },
    gear_robe:        { slot: 'body', name: 'Floor-length robe with runes', colours: ['#3a2a7a', '#1f1740', 'glow'], hides: ['neck'] },
    gear_tunic:       { slot: 'body', name: 'Loose laced shirt', colours: ['#e8dcc0', '#7a4a2a', 'tier'] },
    gear_hide:        { slot: 'body', name: 'Monster hide with bone spikes', colours: ['#5f9a4a', '#3a2a1c', '#f1e2c0'], p: 18, pc: '#4a7a3a' },
    gear_fleece:      { slot: 'body', name: 'Woolly gilet over a shirt', colours: ['#fff2dc', '#7a4a2a', '#c8437a'] },
    gear_tape:        { slot: 'body', name: 'Wrapped in tape', colours: ['#aab4c8', '#ff2b84', '#4a4458'] },
    gear_stopplate:   { slot: 'body', name: 'Road signs, front and back', colours: ['#d8323c', '#fff6ea', '#f0b43a'], hides: ['neck'] },
    gear_box:         { slot: 'body', name: 'A cardboard box', colours: ['#c89a62', '#e8d8b0', '#3a2a24'], hides: ['neck', 'waist'] },
    /* ---------- legs: replaces the trousers ---------- */
    gear_greaves:     { slot: 'legs', name: 'Leg plates and knee caps', colours: ['tier', 'dark', '#3a3444'] },
    gear_legmail:     { slot: 'legs', name: 'Mail leggings', colours: ['#9aa2b4', '#6a3a2a', 'tier'], p: 19, pc: '#4a5064' },
    gear_legleather:  { slot: 'legs', name: 'Laced leather trousers', colours: ['#6a3e26', '#d8b070', '#3a2a1c'] },
    gear_kilt:        { slot: 'legs', name: 'War kilt of leather strips', colours: ['#8a4f2c', 'tier', '#3a2a1c'] },
    /* ---------- feet: replaces the shoes ---------- */
    gear_sabatons:    { slot: 'feet', name: 'Plate boots', colours: ['tier', 'dark', '#3a3444'] },
    gear_furboots:    { slot: 'feet', name: 'Boots with a fur cuff', colours: ['#6a3e26', '#2a1a14', '#e8dcc0'] },
    gear_wellies:     { slot: 'feet', name: 'Rubber boots', colours: ['#3a8a4a', '#f1e2c0', '#1c1620'] },
    /* ---------- hands: replaces gloves, watches and wristbands ---------- */
    gear_gauntlets:   { slot: 'hands', name: 'Plate gauntlets', colours: ['tier', 'dark', '#3a2a24'] },
    gear_mitts:       { slot: 'hands', name: 'Oven mitts', colours: ['#e0566a', '#fff2dc', '#ffffff'] },
    gear_studded:     { slot: 'hands', name: 'Fingerless gloves with studs', colours: ['#3a3048', '#ff2b84', 'tier'] },
    gear_rubbers:     { slot: 'hands', name: 'Washing-up gloves with suds', colours: ['#ffd21a', '#e0a81a', '#dff4ff'] },
    gear_bracers:     { slot: 'hands', name: 'Forearm guards', colours: ['#8a4f2c', 'tier', '#3a2a1c'] },
    /* ---------- back: replaces bags and capes ---------- */
    gear_furcloak:    { slot: 'back', name: 'Heavy cloak, fur collar', colours: ['#7a1f2e', 'tier', '#d8cbb8'] },
    gear_nightcloak:  { slot: 'back', name: 'Ragged cloak, spined collar', colours: ['#2c2350', '#8a86a0', 'glow'] },
    gear_duvet:       { slot: 'back', name: 'A duvet', colours: ['#7a8fe0', '#fff6ea', 'tier'], p: 20, pc: '#4a5cb0' },
    gear_binbag:      { slot: 'back', name: 'A bin bag', colours: ['#2a2638', '#ffc21a', '#ffffff'] },
  },
};
