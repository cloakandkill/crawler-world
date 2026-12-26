/* The big words after a duel or a party boss, on the fight stage */
import * as UI from '../ui/ui.js'; import { wait } from '../util.js';
export async function banner(title, text, colour = 'acid', secs = 2.4) { const n = UI.add(UI.el('div', { id: 'banner', style: 'top:75%' }, UI.el('div.in', { style: 'box-shadow:none;background:none' }, UI.el('div.title', { style: `font-size:64px;color:var(--ink-${colour});text-shadow:var(--edge)` }, title), text ? UI.el('div.head', { style: 'background:var(--ink-black);display:inline-block;padding:8px 12px' }, text) : ''))); await wait(secs); n.remove(); }
