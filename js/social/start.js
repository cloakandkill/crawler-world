/* =====================================================================
   JOINING THE SOCIAL PART TO THE GAME              guide: docs/SOCIAL.md
   The last line of js/game.js calls join(). It reads firebase-config.js:
   when that is empty nothing else is loaded and the game plays alone.
   Otherwise: the Social button, Account in the Menu, the sign-in screen,
   online saves, the guild's corner in Safe Rooms, perks, Fan Boxes and
   friends on the map.   What the game gives the social part: ./host.js
   For testing on a computer: ?emulator=1 (Firebase emulator, 127.0.0.1 only) · ?alone=1 (as if the file were empty)
   ===================================================================== */
import { S, save, replaceSave } from '../core/save.js'; import { on, emit } from '../core/events.js'; import * as ST from '../core/stats.js'; import * as UI from '../ui/ui.js'; import { MENU_ROWS, ROOM_PANELS, ROOM_DOORS, BAG_PANELS } from '../ui/screens.js'; import { startGold, gold } from '../systems/gold.js'; import { visible, setState } from '../core/visible.js'; import { ME } from '../walk.js'; import { LINK } from '../systems/trip.js'; import { wait, fmt, clamp } from '../util.js'; import { testing, testOnline } from '../dev/flag.js';
import SET from '../../content/settings.js'; import MONSTERS from '../../content/monsters.js'; import FLOORS from '../../content/floors/index.js'; import { SOCIAL as D } from '../../content/social.js'; import { TEXT } from '../../content/social-text.js'; import ACH from '../../content/achievements.js'; import LINES from '../../content/showrunner.js'; import VIEW from '../../content/viewers.js'; import SHOW from '../../content/social-show.js';
const { el } = UI, Q = new URLSearchParams(location.search), T = (k, v = {}) => (TEXT[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? ''), NAMES = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];

/* reads the values by name out of whatever was pasted, so extra lines around them do no harm */
export function parseConfig(text) { const t = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, ''), c = {}; for (const n of NAMES) { const m = new RegExp(`["']?${n}["']?\\s*:\\s*["'\`]([^"'\`]+)["'\`]`).exec(t); if (m) c[n] = m[1].trim(); } return c.apiKey && c.projectId ? c : null; }
async function readConfig() {
  if (!D.on || Q.has('alone') || (testing() && !testOnline())) return null; if (Q.has('emulator') && ['127.0.0.1', 'localhost'].includes(location.hostname)) return { apiKey: 'demo', projectId: 'demo-rules', emulator: { host: '127.0.0.1', auth: 9095, firestore: 8085 } };
  try { const r = await fetch('firebase-config.js', { cache: 'no-cache' }); return r.ok ? parseConfig(await r.text()) : null; } catch (e) { return null; }
}

export async function join(game) {
  const { g } = game; let perks = {}, SOC = null; S.viewers.fans = 0; startGold({ more: () => perks.gold || 0, said: (n) => SOC && toast(T('gold.got', { n })) });
  const cfg = await readConfig(); if (!cfg) return; ACH.push(...SHOW.achievements); Object.assign(LINES, SHOW.lines); Object.assign(VIEW.excitement, SHOW.excitement); setState('signin'); (g.has ||= {}).players = true; document.head.append(el('link', { rel: 'stylesheet', href: 'css/social.css' }));
  let user = null, net = null, offline = false; const [soc, AUTH, CLOUD, { connect }, { makeHost, store, lookIn, wornIn }, C, { icon, crest }, { startMap, shown }, { startFans }] = await Promise.all(['./index.js', '../auth.js', '../cloud.js', '../net.js', './host.js', './core.js', './art.js', './onmap.js', './fans.js'].map((f) => import(f))); SOC = soc;

  /* ---------- notes: over the social screen when it's open, later when a fight is on ---------- */
  const line = [], atTitle = () => !!document.getElementById('start'), over = () => !!document.querySelector('#sx:not(.off), #sxAsk, #authScreen'); let note = null, nextNote = 0;
  function toast(text, ms = 3200) { if (!text) return; if (over()) { note?.remove(); note = el('div', { id: 'sxNote', role: 'status' }, text); document.body.append(note); const n = note; setTimeout(() => n.remove(), ms); return; } line.push([text, ms]); if (line.length > 6) line.shift(); say(); }
  function say() { if (!line.length || performance.now() < nextNote || atTitle() || !['map', 'room'].includes(game.view()) || document.querySelector('#floorcard')) return; const [t, ms] = line.shift(); nextNote = performance.now() + 2300; UI.toast(t, ms / 1000); }
  setInterval(say, 400); UI.holdBanners(over);

  /* ---------- the button, the Menu, the Bag and Safe Rooms ---------- */
  const badge = (n) => { let b = button.querySelector('.badge'); if (!n) return b?.remove(); if (!b) button.append(b = el('i.badge')); b.textContent = n > 99 ? '99+' : n; }, open = (tab) => { if (ME.tooFast) return; SOC.online() ? SOC.open(tab) : account(); };
  const button = el('button.dock', { id: 'd-social', onclick: () => open() }, el('i.pic', { html: icon('people', 27) }), el('span', {}, T('social'))); document.getElementById('hud').append(button);
  const who = () => (offline ? T('account.offline') : !user ? T('account.none') : user.isAnonymous ? T('account.guest') : T('account.in', { how: AUTH.describe(user).label }));
  MENU_ROWS.push(() => ['eye', T('menu.see'), T(visible() && user ? 'menu.seen' : 'menu.hidden'), () => (SOC.online() ? SOC.seen() : account())], () => ['key', T('account'), who(), account]);
  BAG_PANELS.push(() => el('div.panel', { id: 'purse' }, el('i.pic', { html: icon('coins', 26) }), el('b', {}, fmt(gold())), el('span.dim', {}, T('gold.about'))));
  ROOM_PANELS.push({ id: 'guild', draw: () => { const G = C.F.guild; return el('button.row', { onclick: () => open('guild') }, el('i.pic', { html: G ? crest(G.crest, 44) : icon('guild', 34) }), el('div.g', {}, el('div.head', {}, G ? C.clean(G.name, 20) : T('room.none')), el('small', {}, T(G ? 'room.guild' : 'room.noneNote')))); } });
  ROOM_DOORS.push({ id: 'guild', label: T('room.door'), act: () => open('guild') });
  /* Backstage: party members to visit (js/ui/backstage.js) */
  Object.assign(LINK, { party: () => SOC.inParty(), list: () => SOC.mates(), door: (u) => SOC.mateDoor(u), welcome: (u) => (SOC.online() ? SOC.welcome(u) : null), open: () => open('party'), look: lookIn, worn: wornIn });
  function account() {
    const box = el('div', { id: 'cwAccount' }), field = el('input', { maxLength: 14, value: S.hero.name || '', placeholder: T('name.hint'), autocomplete: 'off', 'aria-label': T('name') }), body = el('div.rows', { style: 'gap:16px' }, el('div', {}, el('div.label.dim', { style: 'margin-bottom:8px' }, T('name')), el('div.cwName', {}, field, el('button.btn', { onclick: () => { const n = C.clean(field.value, 14); if (n.length < 2) return UI.toast(T('name.short')); S.hero.name = n; save(true); SOC.publish(); UI.toast(T('name.saved', { name: n })); } }, T('save')))), box);
    box.innerHTML = AUTH.menuHtml(); AUTH.wireMenu(box); UI.sheet({ title: T('account'), body });
  }

  /* ---------- starting: sign in, fetch the online save, go live ---------- */
  const ask = (title, text, buttons) => C.ask({ title, text, buttons: buttons.map((b) => ({ ...b, cls: { gold: 'good', danger: 'bad' }[b.cls] || b.cls })) }), begun = () => S.sceneDone || S.hero.level > 1 || S.bag.length > 0;
  SOC.init(makeHost(game, { toast, badge, opened: (v) => { g.covered = v; if (v) ME.route = null; }, ready: () => S.sceneDone && !!S.hero.look && !atTitle() && game.view() === 'map' && !document.querySelector('#floorcard') }));
  AUTH.init(null, { toast, modal: ask, hasSave: begun, offline: () => offline, beforeSignOut: async () => { await SOC.stop(); await CLOUD.stop(); } });
  SOC.useFights(game, () => !atTitle() && !g.fighting && !UI.cutting() && ['map', 'room'].includes(game.view()) && !document.querySelector('#floorcard, #sxAsk, #authScreen, #fast'));
  const summary = (t) => { try { const s = JSON.parse(t); return s.sceneDone ? T('cloud.about', { level: s.hero.level, floor: s.floor.number }) : T('cloud.new'); } catch (e) { return '?'; } };
  const reload = () => { try { sessionStorage.setItem('crawler-world-loaded', '1'); } catch (e) { } location.reload(); };
  async function goLive(u) {
    if (goLive.done) return; goLive.done = true; user = u; let askFirst = false; try { askFirst = sessionStorage.getItem(AUTH.ASK_SAVE) === '1'; sessionStorage.removeItem(AUTH.ASK_SAVE); } catch (e) { }
    const got = testing() ? 'test' : await CLOUD.start(net.db, u.uid, { read: () => JSON.stringify(S), load: replaceSave, started: (t) => { try { const s = JSON.parse(t); return !!(s.sceneDone || s.hero.level > 1 || s.bag.length); } catch (e) { return false; } }, about: summary, ask, reload, calm: () => !g.fighting && !UI.cutting() && game.view() === 'map' }, askFirst);
    if (got === 'loaded') { reload(); await new Promise(() => { }); }
    /* the save was used by another account before: that account's friends, trades and code don't come along, the gold does */
    const s = store(); if (s.uid && s.uid !== u.uid) for (const k of Object.keys(s)) delete s[k]; s.uid = u.uid; save();
    await SOC.start(net.db, u.uid); let loaded = got === 'kept'; try { if (sessionStorage.getItem('crawler-world-loaded')) { sessionStorage.removeItem('crawler-world-loaded'); loaded = true; toast(T('cloud.loaded')); } } catch (e) { } if (loaded) SOC.savesChanged();
  }
  async function askName() { if (S.hero.name) return; const r = await C.ask({ title: T('name.ask'), text: T('name.note'), field: { value: '', hint: T('name.hint'), most: 14 }, buttons: [{ label: T('name.yes'), value: 1, cls: 'good' }] }), n = C.clean(r?.text, 14); if (n.length >= 2) { S.hero.name = n; save(true); SOC.publish(); } }
  /* a slow connection doesn't hold anybody up: the game starts and goes live when it arrives */
  const link = connect(cfg).then(async (n) => { net = n; if (testing()) (await import('../dev/guard.js')).arm(net.db); offline = false; AUTH.init(net, { toast, modal: ask, hasSave: begun, refreshMenu: () => { user = AUTH.user(); }, beforeSignOut: async () => { await SOC.stop(); await CLOUD.stop(); } }); if (AUTH.user()) await goLive(AUTH.user()); }).catch((e) => { offline = true; console.warn('[social] offline', e?.code || e?.message || e); });
  /* after "Walk" is pressed and before anything else: a moment to connect, then the sign-in screen for whoever isn't */
  g.beforeStart.push(async () => {
    let up = null; const t = setTimeout(() => { up = UI.add(el('div', { id: 'floorcard' }, UI.eyeAvatar(), el('div.head', {}, T('connecting')))); }, 500); await Promise.race([link, wait(12)]); clearTimeout(t); up?.remove(); if (!net) { offline = true; return toast(T('offline.start'), 4500); } await link;
    if (!user) { const u = await AUTH.ensureUser(); if (u) await goLive(u); } if (user) await askName();
  });

  const fine = document.querySelector('#start .fine'); if (fine) fine.textContent = T('title.fine');

  /* ---------- while playing ---------- */
  on('*', (f, name) => { if (f.easy) return; const label = name === 'boss.beaten' ? MONSTERS[f.monster]?.name : name === 'floor.cleared' ? FLOORS.find((x) => x.number === f.number)?.name : f.name; SOC.event({ 'achievement.earned': 'achievement' }[name] || name, { ...f, label }); });
  on('fight.won', (f) => { if (f.easy || !perks.xp) return; const n = Math.round(ST.monsterAt(f.monster, S.hero.level + f.levelGap).xp * perks.xp); if (n > 0) { game.gainXp(n); toast(T('perk.xp', { n })); } });
  let touched = Date.now(); for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = Date.now(); }, { capture: true, passive: true });
  const playing = () => S.sceneDone && !document.hidden && !atTitle() && !ME.tooFast && Date.now() - Math.max(touched, ME.movedAt || 0) < D.nearby.idleMinutes * 6e4; on('visible.changed', () => { SOC.visibleChanged(); if (visible() && !SOC.online()) toast(T('near.signIn'), 5000); });
  on('walk.tooFast', () => { SOC.close(); SOC.here(null, false); }); startFans(SOC, toast); startMap(game); let n = 0;
  setInterval(() => {
    if (ME.moving) ME.movedAt = Date.now(); setState(SOC.online() ? 'ready' : 'signin'); LINK.on = SOC.online();
    if (!SOC.online()) { S.viewers.fans = 0; perks = {}; return; } perks = SOC.perks(); S.viewers.fans = Math.round(perks.viewers || 0); 
    SOC.here({ lat: ME.lat, lon: ME.lon }, playing());
    if (g.covered && ME.gps.on && ME.gps.kmh > SET.safety.pauseAboveKmh) SOC.close();
    if (++n % 10 === 0 && perks.heal && game.view() === 'map' && !document.hidden && ST.health() < ST.maxHealth()) ST.setHealth(ST.health() + clamp(ST.maxHealth() * SET.hero.restPerMinute / 6 * perks.heal, .1, 99));
  }, 1000);
  window.crawler.social = { SOC, C, AUTH, CLOUD, get net() { return net; }, get user() { return user; }, people: shown, guildDesk: () => open('guild') };
}
