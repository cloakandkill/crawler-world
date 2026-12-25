/* A pretend game around the social screens, for tests on a computer with the Firebase emulator.
   It shows the whole list of things a game has to offer the social part (docs/SOCIAL.md). */
import { applyTheme } from '/js/ui/theme.js';
import { connect } from '/js/net.js';
import * as AUTH from '/js/auth.js';
import * as CLOUD from '/js/cloud.js';
import * as SOC from '/js/social/index.js';
const Q = new URLSearchParams(location.search), who = Q.get('as') || 'Nova', KEY = 'demo-' + who;
applyTheme();
const CODE = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', rnd = (n) => Array.from({ length: n }, () => CODE[Math.floor(Math.random() * CODE.length)]).join('');
const KINDS = { maul: ['Kerbstone Maul', 'bronze', 'Damage 9'], spear: ['Railing Spear', 'silver', 'Damage 12'], discus: ['Bin-Lid Discus', 'gold', 'Damage 15'], coat: ['Coat of Many Pockets', 'platinum', 'Armor 6'] };
const g = JSON.parse(localStorage.getItem(KEY) || 'null') || { name: who, code: rnd(6), level: 7, floor: 1, viewers: 340, gold: 3000, xp: 0, hp: 82, bag: Object.keys(KINDS).map((k) => ({ iid: rnd(16), k })), social: {} };
const save = () => localStorage.setItem(KEY, JSON.stringify(g)); save();
const log = window.LOG = [], ev = window.EVENTS = [];
const say = (t) => { log.push(t); const d = document.createElement('div'); d.textContent = t; document.getElementById('say').append(d); setTimeout(() => d.remove(), 2500); };
const show = (x) => (KINDS[x?.k] ? { name: KINDS[x.k][0], tier: KINDS[x.k][1], sub: KINDS[x.k][2], icon: `<svg viewBox="0 0 24 24" width="30" height="30"><path d="M4 20L18 6l2 2L6 22zM14 3l7 7" stroke="currentColor" stroke-width="3" fill="none"/></svg>` } : null);
const hue = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
window.HOST = {
  room: true, live: false,
  me: () => ({ name: g.name, code: g.code, level: g.level, floor: g.floor, viewers: g.viewers, gold: g.gold, hp: g.hp, weapon: 'Kerbstone Maul', look: { c: hue(g.name) } }),
  gold: (n) => { if (g.gold + n < 0) return false; g.gold += n; save(); return true; },
  bag: () => g.bag.map((b) => ({ iid: b.iid, ...show(b) })),
  takeItem: (iid) => { const i = g.bag.findIndex((b) => b.iid === iid); if (i < 0) return null; const { iid: _, ...raw } = g.bag.splice(i, 1)[0]; save(); return raw; },
  giveItem: (raw, iid) => { if (!show(raw)) return false; g.bag.push({ ...raw, iid }); save(); return true; },
  showItem: show, give: (r) => { const n = (v) => (Array.isArray(v) ? v[0] : v); if (r.gold) g.gold += n(r.gold); if (r.xp) g.xp += n(r.xp); save(); return [r.gold && n(r.gold) + ' gold', r.xp && n(r.xp) + ' experience', r.heal && 'full health', r.box && `${r.tier} ${r.box} box`].filter(Boolean).join(', '); },
  inSafeRoom: () => window.HOST.room, store: () => g.social, save, busy: () => false, toast: say, emit: (e, f) => ev.push([e, f]), badge: (n) => { document.getElementById('n').textContent = n || ''; },
  avatar: (look, size) => `<svg viewBox="0 0 40 40" width="${size}" height="${size}"><rect width="40" height="40" fill="hsl(${+look?.c || 0} 70% 45%)"/><circle cx="20" cy="17" r="8" fill="#fff2d2" stroke="#0c080d" stroke-width="2.5"/><path d="M6 41c0-19 28-19 28 0z" fill="#0c080d"/></svg>`,
  fanBox: (things, win) => things[win]?.k || 'Fan Box',
};
SOC.init(window.HOST); document.getElementById('nav').onclick = () => SOC.open(); window.SOC = SOC; window.GAME = g;
if (Q.get('off') === null) {
  const net = window.NET = await connect({ apiKey: 'demo', projectId: 'demo-rules', emulator: { host: '127.0.0.1', auth: 9095, firestore: 8085 } });
  let user;
  if (Q.get('auth') !== null) {   // the real sign-in screen and online saves
    const ask = (title, text, buttons) => C.ask({ title, text, buttons }), C = await import('/js/social/core.js');
    AUTH.init(net, { toast: say, modal: ask, hasSave: () => g.xp > 0, beforeSignOut: async () => { await SOC.stop(); await CLOUD.stop(); } }); window.AUTH = AUTH; window.CLOUD = CLOUD; window.SCREEN = true;
    user = await AUTH.ensureUser();
    if (user) window.CLOUDSAID = await CLOUD.start(net.db, user.uid, { read: () => localStorage.getItem(KEY), load: (t) => { localStorage.setItem(KEY, t); Object.assign(g, JSON.parse(t)); }, started: (t) => JSON.parse(t).xp > 0, about: (t) => `Level ${JSON.parse(t).level}, ${JSON.parse(t).gold} gold`, ask, reload: () => location.reload() });
  } else user = net.auth.currentUser || (await net.A.signInAnonymously(net.auth)).user;
  if (user) { await SOC.start(net.db, user.uid); window.UID = user.uid; }
}
window.READY = true;
