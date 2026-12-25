/* Run before each push:  node tools/stamp_build.mjs
   Gives the push a new build number (js/build.js and version.json). Phones that
   have the game open see it within a few minutes and show the Reload bar.
   Forgot it? Nothing breaks: a reload still brings the newest files. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), b = new Date().toISOString().replace(/[-:]/g, '').replace('T', '.').slice(0, 15);
fs.writeFileSync(path.join(R, 'version.json'), JSON.stringify({ build: b }) + '\n'); fs.writeFileSync(path.join(R, 'js/build.js'), `/* written by tools/stamp_build.mjs */\nexport const BUILD = '${b}';\n`); console.log('build', b);
