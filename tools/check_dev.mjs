/* THE CHECKER, devmode part. tools/check.mjs runs it.   Guide: docs/DEVMODE.md
   Reads the tools in js/dev/tools as text (they need a browser to run) and content/devmode.js. */
import fs from 'node:fs'; import D from '../content/devmode.js';
export default function ({ need, pick, file, ICONS }) {
  const tabs = D.tabs.map((t) => t.id), tools = {}, dir = 'js/dev/tools/', FILES = fs.readdirSync(file(dir)).filter((f) => f !== 'index.js'), index = fs.readFileSync(file(dir + 'index.js'), 'utf8');
  for (const t of D.tabs) if (t.icon) pick(t.icon, ICONS, `devmode.js, tab ${t.name}`, 'icon'); need(new Set(tabs).size === tabs.length, 'devmode.js: two tabs have the same id');
  for (const f of FILES) {
    need(index.includes(`'${f.replace('.js', '')}'`), `${dir}${f} isn't in the list in ${dir}index.js, so none of its tools show up`); const text = fs.readFileSync(file(dir + f), 'utf8'), at = [...text.matchAll(/\bid: '(\w+)', tab: '(\w+)'|\b(?:cheat)\('(\w+)'/g)];
    at.forEach((m, i) => { const id = m[1] || m[3], tab = m[2] || (f === 'fight.js' ? 'fight' : 'hero'); need(!tools[id], `${dir}${f}: there is already a tool called "${id}"`); pick(tab, tabs, `${dir}${f}, tool ${id}`, 'tab'); tools[id] = text.slice(m.index, at[i + 1]?.index) + text.slice(0, text.indexOf('export default')); });
  }
  const names = Object.keys(tools); need(names.length > 40, `${dir}: only ${names.length} tools found`);
  for (const s of D.starts) { const w = `devmode.js, start "${s.name}"`; need(s.from === 'new' || s.do?.length, `${w}: needs from: 'new', or a list of tools to press (do)`); for (const [id, v] of s.do || []) { pick(id, names, w, 'tool'); for (const k of Object.keys(v || {})) need(new RegExp(`id: '${k}'`).test(tools[id] || k), `${w}: the tool ${id} has nothing called "${k}" to fill in`); } }
  for (const p of D.places) need(Math.abs(p.lat) < 84 && Math.abs(p.lon) <= 180 && p.name, `devmode.js, place ${p.id}: needs a name, lat and lon`); need(String(D.word || '').trim(), 'devmode.js: word is empty'); need(D.holdSeconds >= 1, 'devmode.js: holdSeconds under 1 would open it by accident');
  const parts = [...fs.readFileSync(file('js/dev/guard.js'), 'utf8').matchAll(/^  (\w+): \{ /gm)].map((m) => m[1]); for (const k of Object.keys(D.online.share)) pick(k, parts, 'devmode.js, online.share', 'part');
  return names.length;
}
