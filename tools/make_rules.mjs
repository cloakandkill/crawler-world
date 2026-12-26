// Builds the Firebase rules from the numbers in content/social.js and content/guilds.js.
//   node tools/make_rules.mjs          writes firebase/firestore.rules and firebase/firestore.short.rules
//   node tools/make_rules.mjs --check  only says whether they are up to date
import fs from 'fs';
import { SOCIAL as S } from '../content/social.js';
import { GUILDS as G } from '../content/guilds.js';

const at = (p) => new URL('../' + p, import.meta.url);
const whole = (v, name, least, most) => { if (!Number.isInteger(v) || v < least || v > most) throw new Error(`${name} must be a whole number from ${least} to ${most} (it is ${v})`); return v; };
const id = (v) => { if (!/^[a-z][a-z0-9_]{0,15}$/.test(v)) throw new Error(`upgrade id "${v}": use small letters, numbers and _ only`); return v; };

const fill = {
  'boards.startHourUTC': whole(S.boards.startHourUTC, 'boards.startHourUTC', 0, 23),
  'boards.pointsPerDay': whole(S.boards.pointsPerDay, 'boards.pointsPerDay', 1, 100000),
  'chat.maxLetters': whole(S.chat.maxLetters, 'chat.maxLetters', 20, 1000),
  'favorites.each': whole(S.favorites.each, 'favorites.each', 1, 10),
  'friends.pointsPerWrite': whole(S.friends.pointsPerWrite, 'friends.pointsPerWrite', 1, 1000),
  'friends.pointsPerDay': whole(S.friends.pointsPerDay, 'friends.pointsPerDay', 1, 10000),
  'nearby.roughLetters': whole(S.nearby.roughLetters, 'nearby.roughLetters', 5, 7),
  'nearby.mostAround': whole(S.nearby.mostAround, 'nearby.mostAround', 5, 60),
  'nearby.seconds': whole(S.nearby.minutes, 'nearby.minutes', 1, 10) * 60 + 30,
  'nearby.exactSeconds': whole(S.nearby.exact.minutes, 'nearby.exact.minutes', 1, 5) * 60 + 30,
  'party.most': whole(S.party.most, 'party.most', 2, 12),
  'party.comeSeconds': whole(S.party.come.minutes, 'party.come.minutes', 1, 10) * 60 + 30,
  'party.nameLetters': whole(S.party.nameLetters, 'party.nameLetters', 5, 40),
  'party.titleTotal': whole(S.party.titleLetters, 'party.titleLetters', 5, 40) * S.party.most,
  'trade.mostGold': whole(S.trade.mostGold, 'trade.mostGold', 0, 1000000),
  'trade.mostItems': whole(S.trade.mostItems, 'trade.mostItems', 1, 3),
  'duel.staleSeconds': whole(S.duel.staleSeconds, 'duel.staleSeconds', 45, 600),
  'raid.staleSeconds': whole(S.raid.staleSeconds, 'raid.staleSeconds', 45, 600),
  'votes.options': '3',   // friends don't vote on Fan Boxes any more (content/fan-box.js). The rule for it is still published, does no harm, and stays the same until somebody takes it out of template.rules
  'guild.nameLeast': whole(G.nameLetters[0], 'guild nameLetters', 1, 10),
  'guild.nameMost': whole(G.nameLetters[1], 'guild nameLetters', 5, 40),
  'guild.mottoLetters': whole(G.mottoLetters, 'mottoLetters', 0, 200),
  'members.base': whole(G.members.base, 'members.base', 1, 40),
  'members.perLevel': whole(G.members.perLevel, 'members.perLevel', 0, 20),
  'vault.mostPerGift': whole(G.vault.mostPerGift, 'vault.mostPerGift', 1, 1000000),
  'chest.base': whole(G.chest.base, 'chest.base', 1, 60),
  'chest.perLevel': whole(G.chest.perLevel, 'chest.perLevel', 0, 20),
  'renown.perDay': whole(G.renown.perDay, 'renown.perDay', 1, 10000),
  contractStepsPerWrite: whole(G.contractStepsPerWrite, 'contractStepsPerWrite', 1, 1000),
  upgrades: G.upgrades.map((u) => `bought('${id(u.id)}', ${whole(u.price, u.id + ' price', 1, 1000000)}, ${whole(u.most, u.id + ' most', 1, 20)})`).join('\n          || '),
  held: Array.from({ length: S.trade.mostItems }, (_, i) => `(l.size() < ${i + 1} || held(l[${i}]))`).join(' && '),
};
let src = fs.readFileSync(at('firebase/template.rules'), 'utf8');
src = src.replace(/\{\{([\w.]+)\}\}/g, (m, k) => { if (!(k in fill)) throw new Error('template.rules asks for ' + k); return fill[k]; });

/* the version to paste: no comments, little spacing */
function short(t) {
  let out = '', i = 0, q = null;
  while (i < t.length) {
    const c = t[i], n = t[i + 1];
    if (q) { out += c; if (c === '\\') { out += n; i += 2; continue; } if (c === q) q = null; i++; continue; }
    if (c === "'") { q = c; out += c; i++; continue; }
    if (c === '/' && n === '/') { while (i < t.length && t[i] !== '\n') i++; continue; }
    if (c === '/' && n === '*') { i = t.indexOf('*/', i + 2) + 2; continue; }
    out += c; i++;
  }
  return out.split('\n').map((l) => l.trim()).filter(Boolean).join('\n') + '\n';
}
const files = { 'firebase/firestore.rules': src, 'firebase/firestore.short.rules': short(src) };
let stale = 0;
for (const [p, text] of Object.entries(files)) {
  const old = fs.existsSync(at(p)) ? fs.readFileSync(at(p), 'utf8') : '';
  if (old === text) continue;
  stale++; if (!process.argv.includes('--check')) fs.writeFileSync(at(p), text);
}
if (process.argv.includes('--check')) { console.log(stale ? 'The rules are out of date: run node tools/make_rules.mjs, then publish them.' : 'The rules match the data files.'); process.exit(stale ? 1 : 0); }
console.log(stale ? 'New rules written. Publish them in Firebase (docs/FIREBASE-SETUP.md).' : 'Nothing changed.', `Short version: ${files['firebase/firestore.short.rules'].length} letters.`);
