/* =====================================================================
   THE LITTLE PICTURES on the Customize screen.
     node tools/hero/pics.mjs            all of them
     node tools/hero/pics.mjs hat back   only these sheets
   Run it after adding or changing something to wear, a body or a ready-made
   hero. Writes models/hero/pics/*.webp and js/customize/pics.js.
   Setup: see the top of tools/hero/headless.mjs.
   ===================================================================== */
import * as H from './headless.mjs'; import fs from 'node:fs'; import path from 'node:path';
const W = (await H.J('content/customize/wardrobe.js')).default, B = (await H.J('content/customize/bodies.js')).default, HE = (await H.J('content/heroes.js')).default, { makeHero, dropHero } = await H.J('js/view/hero.js'), want = process.argv.slice(2), N = 128, SS = 2;
const keys = (l) => new Set(l.flatMap((t) => Object.keys(t.v))).size, plain = { skin: '#d8a078', hair: null, grime: 0, wear: {} }, wear = (i) => ({ ...plain, wear: { [i.slot]: { id: i.id } } });
/* sheet: [things], how each is shown: { look, view: [turn, height, how much fits, tilt, sideways], hide } */
const HEAD = [.5, 2.36, .74], SHEETS = {
  people: [HE.map((h) => ({ id: h.id, look: h.look, view: [.35, 1.31, 2.95, .06] })), 1.5], hair: [W.items.filter((i) => i.slot === 'hair').map((i) => ({ id: i.id, look: { ...plain, hair: i.id, hairColour: '#6a4028', eye: 'steady' }, view: [.55, 2.33, .86] }))], beard: [W.items.filter((i) => i.slot === 'beard').map((i) => ({ id: i.id, look: { ...plain, beard: i.id, hairColour: '#6a4028' }, view: [.45, 2.17, .74] }))],
  shape: [[...B.types.map((t) => ({ id: t.id + B.sliders.body.length, look: { ...plain, body: t.v, hair: 'hair_buzz', hairColour: '#3a2418', wear: { top: { id: 'tank_white', c: ['#c8c0d0', '#a8a0b0', '#ffffff'] }, bottoms: { id: 'shorts_khaki', c: ['#5a5068', '#4a4058', '#4a4058'] } } }, view: [.35, 1.31, 2.95], pose: 'Idle' })), ...B.noses.map((t) => ({ id: t.id + keys(B.noses), look: { ...plain, body: t.v }, view: [.9, 2.27, .4, .02, .15] })), ...B.jaws.map((t) => ({ id: t.id + keys(B.jaws), look: { ...plain, body: t.v }, view: [.3, 2.27, .62] }))]],
  ...Object.fromEntries(Object.entries({ top: [.35, 1.6, 1.12], over: [.35, 1.5, 1.2], bottoms: [.35, .72, 1.42], shoes: [.75, .12, .62, .35], hat: [.5, 2.5, .72], eyewear: [.5, 2.28, .6, .1, .05], neck: [.3, 1.78, .66], hands: [.1, 1.18, .52, .1, .8], waist: [.35, 1.18, .66], back: [2.75, 1.5, 1.15] }).map(([s, v]) => [s, [W.items.filter((i) => i.slot === s).map((i) => ({ id: i.id, look: wear(i), view: v, hide: { body: true } }))]])),
};
const file = path.join(H.ROOT, 'js/customize/pics.js'); let old = {}; try { old = (await import(file)).default; } catch (e) { } const done = Object.fromEntries(Object.keys(SHEETS).filter((k) => old[k]).map((k) => [k, old[k]])); fs.mkdirSync(path.join(H.ROOT, 'models/hero/pics'), { recursive: true });
for (const [name, [list, tall = 1]] of Object.entries(SHEETS)) {
  if (want.length && !want.includes(name)) continue; const w = N * SS, h = Math.round(N * tall) * SS, R = await H.makeRenderer(w, h), T = R.THREE, sc = new T.Scene(), cam = new T.PerspectiveCamera(20, w / h, .1, 40), sun = new T.DirectionalLight('#ffeccc', 3); sun.position.set(-5, 10, 6); sc.add(new T.HemisphereLight('#cdb8ff', '#6a3050', 1.7), sun); R.r.setClearColor(0, 0);
  const across = Math.min(8, list.length), down = Math.ceil(list.length / across), S = H.createCanvas(across * N, down * h / SS), x = S.getContext('2d'); let i = 0;
  for (const it of list) { const m = makeHero(null, {}, { detail: 'near', shadow: false }); m.userData.hide = it.hide; const { setLook } = await H.J('js/view/hero.js'); await setLook(m, it.look); const u = m.userData; u.gl.mixer.stopAllAction(); if (it.pose || name === 'people') { u.gl.actions[it.pose || 'Pose'].reset().play(); u.gl.mixer.setTime(.4); } u.fixFace = 'calm'; m.rotation.y = it.view[0]; sc.add(m); const [, y, size, tilt = .1, side = 0] = it.view, d = size / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(side, y + Math.sin(tilt) * d, Math.cos(tilt) * d); cam.lookAt(side, y, 0); sc.updateMatrixWorld(true); R.r.render(sc, cam); x.drawImage(R.grab(), (i % across) * N, (i / across | 0) * h / SS, N, h / SS); sc.remove(m); dropHero(m); i++; }
  const f = `models/hero/pics/${name}.webp`, b = S.toBuffer('image/webp', 82); fs.writeFileSync(path.join(H.ROOT, f), b); done[name] = { file: f, across, down, ids: list.map((l) => l.id) }; console.log(name.padEnd(9), String(list.length).padStart(3), 'pictures', (b.length / 1024).toFixed(0).padStart(4), 'KB'); R.gl.getExtension('STACKGL_destroy_context')?.destroy?.();
}
fs.writeFileSync(file, '/* made by tools/hero/pics.mjs. Do not edit here. */\nexport default {\n' + Object.entries(done).map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`).join('\n') + '\n};\n'); process.exit(0);
