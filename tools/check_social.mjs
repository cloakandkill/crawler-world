// Checks the social files for mistakes: node tools/check_social.mjs
import fs from 'fs'; import { spawnSync } from 'child_process';
import { SOCIAL as S } from '../content/social.js'; import { GUILDS as G } from '../content/guilds.js'; import { TEXT } from '../content/social-text.js'; import { STICKERS } from '../content/stickers.js';
const bad = [], root = new URL('..', import.meta.url), read = (p) => fs.readFileSync(new URL(p, root), 'utf8');
const TIERS = ['bronze', 'silver', 'gold', 'platinum', 'legendary', 'celestial'];
let BOXES = null; try { const m = await import('../content/boxes.js'); BOXES = Object.keys(m.BOXES || m.default?.types || m.default || {}); } catch (e) { }
const reward = (r, where) => { if (!r || !Object.keys(r).length) return bad.push(`${where}: no reward`); for (const k of Object.keys(r)) if (!['gold', 'xp', 'heal', 'box', 'tier'].includes(k)) bad.push(`${where}: "${k}" isn't a reward`); if (r.box && !TIERS.includes(r.tier)) bad.push(`${where}: tier "${r.tier}" doesn't exist`); if (r.box && BOXES?.length && !BOXES.includes(r.box)) bad.push(`${where}: there is no "${r.box}" box`); };
S.gifts.prizes.forEach((p, i) => { reward(p.reward, `gifts.prizes line ${i + 1}`); if (!(p.weight > 0)) bad.push(`gifts.prizes line ${i + 1}: weight must be more than 0`); });
Object.entries(S.party.cut).forEach(([e, r]) => { reward(r, `party.cut ${e}`); for (const k of ['said.', 'did.']) if (!TEXT[k + e]) bad.push(`content/social-text.js has no "${k + e}"`); });
S.boards.prizes.forEach((p) => reward(p.reward, `boards.prizes ${p.from} to ${p.to}`)); G.contracts.forEach((c) => { reward(c.reward, `contract ${c.id}`); if (!(c.n > 0)) bad.push(`contract ${c.id}: n must be more than 0`); });
const up = (list, f, what) => list.slice(1).forEach((x, i) => { if (!(x[f] > list[i][f])) bad.push(`${what}: "${x.name || x.title}" must need more than the one before it`); }); up(S.friends.levels, 'points', 'friends.levels'); up(G.levels, 'renown', 'guild levels');
const twice = (l, what) => l.forEach((x, i) => { if (l.indexOf(x) !== i) bad.push(`${what}: "${x}" is there twice`); }); twice(STICKERS.map((s) => s.id), 'stickers'); twice(G.upgrades.map((u) => u.id), 'upgrades'); twice(G.contracts.map((c) => c.id), 'contracts');
STICKERS.forEach((s) => { if (!S.friends.levels.some((l) => l.stickers.includes(s.set))) bad.push(`sticker ${s.id}: no friendship level opens the set "${s.set}"`); });
G.upgrades.forEach((u) => Object.keys(u.perk).forEach((k) => { if (!['xp', 'gold', 'heal', 'viewers'].includes(k)) bad.push(`upgrade ${u.id}: the game doesn't read the perk "${k}"`); }));
if (S.nearby.roughLetters < 5 || S.nearby.roughLetters > 7) bad.push('nearby.roughLetters must be 5, 6 or 7'); if (S.nearby.minutes > 20) bad.push('nearby.minutes can be 20 at most'); if (S.nearby.exact.minutes > 5) bad.push('nearby.exact.minutes can be 5 at most');
const code = fs.readdirSync(new URL('js/social/', root)).map((f) => read('js/social/' + f)).join('\n'), art = read('js/social/art.js');
for (const m of code.matchAll(/\b(?:TH?|toast|none)\('([\w.]+)'(?=[,)])/g)) { const k = m[1]; if (!TEXT[k] && !TEXT[k + '.title'] && !k.endsWith('.')) bad.push(`content/social-text.js has no "${k}"`); }
for (const m of code.matchAll(/confirm\('([\w.]+)'(?=[,)])/g)) for (const p of ['title', 'text', 'yes']) if (!TEXT[`${m[1]}.${p}`]) bad.push(`content/social-text.js has no "${m[1]}.${p}"`);
G.upgrades.forEach((u) => { if (!art.includes(`  ${u.icon}: '`)) bad.push(`upgrade ${u.id}: no icon "${u.icon}"`); }); G.crests.icons.forEach((i) => { if (!new RegExp(`\\b${i}: '<path`).test(art)) bad.push(`crest "${i}" has no drawing`); });
const r = spawnSync(process.execPath, [new URL('tools/make_rules.mjs', root).pathname, '--check'], { encoding: 'utf8' }); if (r.status) bad.push((r.stdout || r.stderr).trim().split('\n').pop());
console.log(bad.length ? [...new Set(bad)].map((b) => '✗ ' + b).join('\n') : '✓ The social files look right.'); process.exit(bad.length ? 1 : 0);
