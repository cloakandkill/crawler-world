/* Start a patch note:   node tools/new_note.mjs name-of-the-update
   Makes content/patch-notes/<today>-name-of-the-update.js for you to fill in. Guide: docs/PATCH-NOTES.md */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { DIR } from './notes.mjs';
const slug = process.argv.slice(2).join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (!slug) { console.log('Give it a name:  node tools/new_note.mjs pets-and-pet-food'); process.exit(1); }
const f = `${DIR}/${new Date().toISOString().slice(0, 10)}-${slug}.js`, full = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', f); if (fs.existsSync(full)) { console.log(`${f} is already there. Pick another name, or open that one`); process.exit(1); }
fs.writeFileSync(full, `/* guide: docs/PATCH-NOTES.md. Delete the lists you don't need */
export default {
  title: 'TODO what it is, in a few words',
  say: 'TODO one line from the System AI. The joke goes here, not below',
  new: [
    'TODO something you can do now',
  ],
  changed: [
    'TODO something that works differently',
  ],
  fixed: [
    'TODO something that was broken',
  ],
};
`); console.log(`Made ${f}. Fill it in, then run  node tools/stamp_build.mjs`);
