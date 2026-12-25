/* =====================================================================
   DEVMODE: THE MENU. Draws whatever the tools in js/dev/tools list, and is
   the one place that asks before the real save is changed.
   How a tool is written: docs/DEVMODE.md
   ===================================================================== */
import { el, icon, sheet, toast, root } from '../ui/ui.js'; import { S, save } from '../core/save.js'; import { sfx } from '../audio.js'; import { testing, DEV, setDev } from './flag.js'; import { CH, dirty, anyOn } from './cheats.js'; import * as SV from './saves.js';
let sheetNow = null, chipNow = null, D = null; const P = { tab: null, find: '', values: {}, sure: false };
const val = (v, ...a) => (typeof v === 'function' ? v(D, ...a) : v);

/* ---------- the DEV mark: always there while devmode is open. A tap opens the menu, or the fight's buttons ---------- */
export function chip(d) {
  D = d; if (!chipNow) { chipNow = el('button', { id: 'devchip', onclick: () => { sfx('tap'); D.view() === 'fight' ? bar() : D.view() === 'box' ? null : open(D); } }); root.append(chipNow); setInterval(mark, 500); } mark();
}
function mark() {
  const on = anyOn().length, t = testing() ? (DEV.online ? 'DEV · test copy · online' : 'DEV · test copy') : 'DEV · real save'; if (chipNow.textContent !== t) chipNow.replaceChildren(t); chipNow.className = (testing() ? 'test' : 'real') + (on ? ' cheats' : ''); chipNow.setAttribute('aria-label', 'Devmode, ' + (testing() ? 'test copy' : 'real save'));
  if (D.view() !== 'fight') document.getElementById('devbar')?.remove(); if (D.view() === 'fight' && root.lastElementChild !== chipNow && !document.querySelector('.sheet')) root.append(chipNow);
}
export function gone() { chipNow?.remove(); chipNow = null; }

/* ---------- in a fight: a small row of buttons, so the fight stays in view ---------- */
function bar() {
  const old = document.getElementById('devbar'); if (old) return old.remove(); const n = el('div', { id: 'devbar' }); root.append(n);
  const draw = () => n.replaceChildren(...D.tools.filter((t) => t.inFight).flatMap((t) => (t.set ? [el('button' + (val(t.on) ? '.on' : ''), { onclick: async () => { await flip(D, t); draw(); } }, t.short || t.name)] : t.buttons.map((b, i) => el('button', { onclick: () => { n.remove(); press(D, t, i, startValues(D, t)); } }, b[0]))))); draw();
}

/* ---------- values: what somebody typed or picked, kept while the game runs ---------- */
export function startValues(d, t) { D ||= d; const v = (P.values[t.id] ||= {}); for (const f of t.fields || []) { if (f.pick) { const l = list(f); if (!l.some(([x]) => x === v[f.id])) v[f.id] = val(f.start) ?? l[0]?.[0]; } else if (v[f.id] == null || f.live) v[f.id] = val(f.start) ?? (f.number ? 1 : ''); } return v; }
const list = (f) => (val(f.pick, P) || []).map((o) => (Array.isArray(o) ? o : [o, String(o)]));

/* ---------- pressing a button ---------- */
/* before the first change to the real save: say so plainly, and keep a copy */
function mayChange(t) {
  if (testing() || (!t.saves && !t.cheat) || (P.sure && !t.big)) return Promise.resolve(true);
  return new Promise((ok) => { let y = false; const s = sheet({ title: 'Real save', back: 'Cancel', onclose: () => !y && ok(false), foot: el('button.btn.pink', { onclick: () => { y = true; SV.keepBackup(); P.sure = true; s.close(); ok(true); } }, 'Change it'), body: el('div.rows', { style: 'gap:14px;font-size:18px' },
    el('p', {}, `“${t.name}” changes your real game, not a copy.`), el('p', {}, 'A copy of it as it is now is kept in the Saves tab. Friends will see your new level. Boards, guilds and trades stay shut until you reload.'), el('button.btn.wide', { onclick: () => { y = true; s.close(); ok(false); SV.toTest(undefined, { open: P.tab, say: 'This is a test copy. Do what you like' }, D.mode()); } }, 'Use a test copy instead')) }); });
}
export async function press(d, t, i, values, { quiet } = {}) {
  D ||= d; if (!quiet && !await mayChange(t)) return; if (t.saves || t.cheat) dirty(); if (t.closes && !quiet) close();
  try { const r = await t.buttons[i][1](D, values); if (t.saves) { D.fresh(); save(true); } if (typeof r === 'string' && !quiet) toast(r, 2.6); redraw(); return r; } catch (e) { console.error('[devmode] ' + t.id, e); if (quiet) throw e; toast(`That didn’t work: ${e.message}`, 4); }
}
async function flip(d, t) { if (!await mayChange(t)) return; if (t.saves || t.cheat) dirty(); try { const r = await t.set(D, !val(t.on)); if (typeof r === 'string') toast(r, 2.4); } catch (e) { console.error('[devmode] ' + t.id, e); toast(`That didn’t work: ${e.message}`, 4); } if (t.saves) save(true); mark(); }

/* ---------- drawing a tool ---------- */
function field(t, f, v) {
  const name = f.name ? el('span', {}, f.name) : null, set = (x) => { v[f.id] = x; if (f.changes) redraw(); };
  if (f.pick) { const l = list(f), groups = new Map(); for (const [x, label, g] of l) { if (!groups.has(g || '')) groups.set(g || '', []); groups.get(g || '').push(new Option(label, String(l.findIndex((o) => o[0] === x)), false, x === v[f.id])); } const s = el('select', { 'aria-label': f.name || t.name, onchange: () => set(l[+s.value][0]) }, [...groups].map(([g, o]) => (g ? el('optgroup', { label: g }, o) : o)).flat()); return el('label' + (f.small ? '.small' : ''), {}, name, s); }
  if (f.number) { const [lo, hi, step = 1] = f.number.map((x) => val(x)), n = el('input', { type: 'number', inputMode: lo < 0 || step % 1 ? 'text' : 'numeric', value: v[f.id], 'aria-label': f.name || t.name, onfocus: () => n.select?.(), oninput: () => { const x = parseFloat(n.value); if (Number.isFinite(x)) v[f.id] = Math.max(lo, Math.min(hi, x)); }, onblur: () => { n.value = v[f.id]; } }); return el('label.small', {}, name, n); }
  const n = el('input', { type: 'text', value: v[f.id], placeholder: f.hint || '', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, 'aria-label': f.name || t.name, oninput: () => { v[f.id] = n.value; } }); return el('label', {}, name, n);
}
function card(t) {
  const v = startValues(D, t), about = val(t.about), n = el('div.devtool', { 'data-tool': t.id }, el('div.g', {}, el('div.head', {}, t.name), about ? el('small', {}, about) : null));
  if (t.set) { n.append(el('span.switch')); n.classList.add('flip'); if (val(t.on)) n.classList.add('on'); n.setAttribute('role', 'switch'); n.setAttribute('aria-checked', String(!!val(t.on))); n.onclick = async () => { sfx('tap'); await flip(D, t); redraw(); }; return n; }
  if (t.fields?.length) n.append(el('div.fields', {}, t.fields.filter((f) => !f.when || f.when(D, v)).map((f) => field(t, f, v))));
  if (t.draw) { const x = t.draw(D, redraw); if (x) n.append(x); }
  if (t.buttons?.length) n.append(el('div.acts', {}, t.buttons.map((b, i) => el('button' + (b[2]?.on?.(D) ? '.on' : '') + (b[2]?.bad ? '.bad' : ''), { onclick: () => { sfx('tap'); press(D, t, i, v); } }, val(b[0])))));
  return n;
}
const has = (t, q) => q.split(/\s+/).every((w) => `${t.name} ${val(t.about) || ''} ${t.words || ''} ${(t.buttons || []).map((b) => val(b[0])).join(' ')} ${D.CONF.tabs.find((x) => x.id === t.tab)?.name}`.toLowerCase().includes(w));
let bodyNow = null, tabsNow = null;
export function redraw() {
  if (!sheetNow || !bodyNow?.isConnected) return; const q = P.find.trim().toLowerCase(), l = D.tools.filter((t) => (q ? has(t, q) : t.tab === P.tab) && (!t.when || t.when(D)));
  tabsNow.replaceChildren(...D.CONF.tabs.filter((t) => D.tools.some((x) => x.tab === t.id)).map((t) => el('button' + (!q && t.id === P.tab ? '.on' : ''), { onclick: () => { P.tab = t.id; P.find = ''; const f = document.getElementById('devfind'); if (f) f.value = ''; sfx('tap'); redraw(); sheetNow.node.scrollTop = 0; } }, icon(t.icon), t.name)));
  bodyNow.replaceChildren(...(l.length ? l.map((t) => { try { return card(t); } catch (e) { console.error('[devmode] ' + t.id, e); return el('div.devtool', {}, el('div.head', {}, t.name), el('small', {}, 'This tool couldn’t be drawn: ' + e.message)); } }) : [el('div.panel.dim', {}, 'Nothing by that name.')]));
}
export function open(d, { tab, first } = {}) {
  D = d; close(); if (D.view() === 'fight') return bar(); P.tab = tab || P.tab || D.CONF.tabs[0].id; P.find = '';
  const find = el('input', { id: 'devfind', type: 'search', placeholder: 'Find a tool', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, 'aria-label': 'Find a tool', oninput: () => { P.find = find.value; redraw(); } });
  tabsNow = el('div.tabs'); bodyNow = el('div.rows');
  const note = first && !testing() ? el('div.panel.warn', {}, icon('lock'), el('div', {}, el('div.head', {}, 'You’re in your real save'), el('small', {}, 'Test on a copy, and your real game can’t be harmed. Going back brings it back exactly.'), el('button.btn.small', { style: 'margin-top:10px', onclick: () => SV.toTest(undefined, { open: 'saves', say: 'This is a test copy. Do what you like' }, D.mode()) }, 'Make a test copy'))) : null;
  sheetNow = sheet({ title: 'Devmode', cls: '.devsheet', body: el('div', {}, el('div.bagbar', {}, find, tabsNow), note, bodyNow), foot: el('button.btn.plain', { onclick: () => { setDev({ on: false }); if (testing()) return SV.toReal({ say: 'Devmode is off. This is your real save' }, D.mode()); D.again({ say: 'Devmode is off' }); } }, 'Switch off') }); redraw();
}
export function close() { sheetNow?.close(); sheetNow = null; }
export { S };
