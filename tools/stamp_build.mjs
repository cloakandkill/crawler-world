/* Run before each push:  node tools/stamp_build.mjs
   Gives the push a new build number (js/build.js and version.json) and gathers
   the patch notes into patch-notes.jsonl. Phones that have the game open see the
   new number within a few minutes and show the Reload bar.
   A merge conflict in one of those three files? Just run this again: it writes
   them from scratch. Forgot it? Nothing breaks: a reload still brings the newest
   files, only the note isn't announced until the next stamped push. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { writeNotes, missing } from './notes.mjs';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), b = new Date().toISOString().replace(/[-:]/g, '').replace('T', '.').slice(0, 15);
fs.writeFileSync(path.join(R, 'version.json'), JSON.stringify({ build: b }) + '\n'); fs.writeFileSync(path.join(R, 'js/build.js'), `/* written by tools/stamp_build.mjs */\nexport const BUILD = '${b}';\n`); console.log('build', b);
const n = await writeNotes(b), gap = await missing(); console.log(`${n.count} patch notes gathered`); for (const x of [...n.bad, gap].filter(Boolean)) { console.log('  ✗ ' + x); process.exitCode = 1; }
