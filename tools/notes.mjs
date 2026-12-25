/* =====================================================================
   PATCH NOTES, the part the tools share           guide: docs/PATCH-NOTES.md
   Reads content/patch-notes/*.js, writes patch-notes.jsonl (what the game
   loads: one line per update), and says when an update has no note.
   You don't run this one. Use  node tools/new_note.mjs name-of-the-update
   and  node tools/stamp_build.mjs ; node tools/check.mjs does the checking.
   ===================================================================== */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DIR = 'content/patch-notes', OUT = 'patch-notes.jsonl', KINDS = ['new', 'changed', 'fixed'], LIVE = 'origin/main';
const file = (p) => path.join(ROOT, p), git = (...a) => { try { return execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }); } catch (e) { return null; } };
/* one line = one update. Lines that aren't JSON (a merge gone wrong) are skipped, and a later line for the same id wins */
export const parse = (text) => { const m = new Map(); for (const l of (text || '').split('\n')) { try { const n = JSON.parse(l); if (n?.id) m.set(n.id, n); } catch (e) { /* not a note */ } } return m; };
const stamp = (at) => at.replace(/[-:]/g, '').replace(' ', '.') + '00';     // '2026-12-25 06:12' -> '20261225.061200', the same shape as a build number

/* what is live: the notes on GitHub's main, as of the last pull. null = this folder isn't a git copy */
export const live = () => { if (git('rev-parse', '--verify', LIVE) == null) return null; return { notes: parse(git('show', `${LIVE}:${OUT}`)), build: JSON.parse(git('show', `${LIVE}:version.json`) || '{}').build || '' }; };

export async function readNotes() {
  const out = [], bad = []; for (const f of fs.readdirSync(file(DIR)).filter((x) => x.endsWith('.js')).sort()) {
    const id = f.slice(0, -3), w = `${DIR}/${f}`; let n; try { n = (await import(pathToFileURL(file(w)).href + '?t=' + Date.now())).default; } catch (e) { bad.push(`${w} can't be read: ${e.message}`); continue; }
    if (!/^[a-z0-9-]+$/.test(id)) bad.push(`${w}: a file name here takes small letters, numbers and hyphens only`); if (!n || typeof n !== 'object') { bad.push(`${w}: starts with export default { … }`); continue; }
    for (const k of Object.keys(n)) if (!['at', 'title', 'say', 'hidden', ...KINDS].includes(k)) bad.push(`${w}: "${k}" isn't a word a note knows. Use title, say, new, changed, fixed, hidden or at`);
    if (n.at && !/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(n.at)) bad.push(`${w}: at should look like '2026-12-25 06:12' (UTC)`); for (const k of KINDS) if (n[k] && (!Array.isArray(n[k]) || n[k].some((x) => typeof x !== 'string' || !x.trim()))) bad.push(`${w}: ${k} should be a list of lines: ['…', '…']`);
    if (!n.title?.trim()) bad.push(`${w}: needs a title`); if (!n.hidden && !KINDS.some((k) => n[k]?.length)) bad.push(`${w}: has no lines under new, changed or fixed`); out.push({ id, ...n });
  } return { notes: out, bad };
}
/* a note gets the number of the build it first goes out with, and keeps it. An old one can say when with `at` */
export function lines(notes, build, was) { return notes.map((n) => { const { id, at, ...rest } = n; return { id, build: at ? stamp(at) : was.get(id)?.build || build, ...rest }; }).sort((a, b) => (a.build < b.build ? -1 : a.build > b.build ? 1 : a.id < b.id ? -1 : 1)); }
export async function writeNotes(build) { const L = live(), was = L ? L.notes : parse(fs.existsSync(file(OUT)) ? fs.readFileSync(file(OUT), 'utf8') : ''), { notes, bad } = await readNotes(); fs.writeFileSync(file(OUT), lines(notes, build, was).map((n) => JSON.stringify(n)).join('\n') + '\n'); return { count: notes.length, bad }; }

/* files a player would notice */
const GAME = ['content', 'js', 'css', 'models', 'icons', 'vendor', 'index.html', 'sw.js', 'manifest.webmanifest'];
/* did something in the game change since what's live, without a new note? Gives back what to say, or null */
export async function missing() {
  const L = live(); if (!L) return null; const now = (await readNotes()).notes, fresh = now.filter((n) => !L.notes.has(n.id)), base = git('merge-base', 'HEAD', LIVE)?.trim() || LIVE;
  const changed = [...new Set([...(git('diff', '--name-only', base, '--', ...GAME) || '').split('\n'), ...(git('ls-files', '--others', '--exclude-standard', '--', ...GAME) || '').split('\n')])].filter((f) => f && f !== 'js/build.js' && !f.startsWith(DIR + '/'));
  return changed.length && !fresh.length ? `This update has no patch note (${changed.length} game file${changed.length > 1 ? 's' : ''} changed: ${changed.slice(0, 3).join(', ')}${changed.length > 3 ? ' …' : ''}). Run  node tools/new_note.mjs name-of-the-update  and fill it in. Nothing a player would notice? Put hidden: true in it` : null;
}
/* for tools/check.mjs */
export async function checkNotes({ bad, warn }) {
  const { notes, bad: wrong } = await readNotes(), L = live(); bad.push(...wrong); const gap = await missing(); if (gap) bad.push(gap);
  if (L) { const have = new Set(notes.map((n) => n.id)), base = git('merge-base', 'HEAD', LIVE)?.trim(); for (const id of parse(base && git('show', `${base}:${OUT}`)).keys()) if (!have.has(id)) bad.push(`${DIR}/${id}.js is live but missing here. Bring it back (git checkout ${LIVE} -- ${DIR}/${id}.js): a note is never renamed or deleted`); }
  const out = parse(fs.existsSync(file(OUT)) ? fs.readFileSync(file(OUT), 'utf8') : ''), same = (n) => { const { at, ...a } = n, { build, ...b } = out.get(n.id) || {}; return JSON.stringify(a) === JSON.stringify(b); }; if (!wrong.length && (out.size !== notes.length || !notes.every(same))) bad.push(`${OUT} is behind the notes. Run  node tools/stamp_build.mjs`);
  for (const n of notes) { const w = `${DIR}/${n.id}.js`; if (n.hidden) continue; if ((n.title || '').length > 36) warn.push(`${w}: the title is ${n.title.length} letters long; over 36 is cut short on a small phone`); if ((n.say || '').length > 130) warn.push(`${w}: say is over 130 letters`); for (const k of KINDS) { for (const l of n[k] || []) if (l.length > 140) warn.push(`${w}: "${l.slice(0, 30)}…" is over 140 letters`); if (/TODO/.test(JSON.stringify(n[k] || ''))) bad.push(`${w}: still has a TODO in it`); } if (/TODO/.test((n.title || '') + (n.say || ''))) bad.push(`${w}: still has a TODO in it`); }
  return notes.filter((n) => !n.hidden).length;
}
