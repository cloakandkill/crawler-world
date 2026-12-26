/* The Bag's tab for odd things: junk you can look at, use (nothing happens) and sell to a keeper. Data: content/oddments.js, rules: js/systems/oddments.js */
import { el, icon, toast } from './ui.js'; import * as OD from '../systems/oddments.js'; import { sfx } from '../audio.js';
const tile = (id, n, onclick) => { const d = OD.oddment(id); return el('button.item', { style: '--tc:var(--ink-bone)', 'aria-label': d.name + (n > 1 ? `, ${n} of them` : ''), onclick }, el('span', { style: `font-size:38px;color:${d.colour};display:grid;place-items:center;height:100%` }, icon(d.icon)), n > 1 ? el('span.x', {}, '×' + n) : null); };
/* panel, shut, sells, redraw: from js/ui/bag.js */
export function oddThings({ panel, shut, sells, redraw }) {
  const l = OD.owned(); if (!l.length) return el('div.panel.dim', {}, 'No junk at the moment. Give it time.');
  const open = (id) => {
    const d = OD.oddment(id), n = OD.owned().find(([k]) => k === id)?.[1] || 0, said = el('p.oddline', { role: 'status', style: 'min-height:2.6em' });
    panel(el('div.top', {}, tile(id, 1, () => { })), el('div.head', {}, d.name), el('small', {}, d.about), said,
      el('div.acts', {}, el('button.btn', { onclick: () => { sfx('tap'); said.textContent = OD.use(id); } }, d.verb || 'Use'), sells() ? el('button.btn.plain', { onclick: () => { const g = OD.sell(id); if (g) { sfx('coin'); toast(`+${g} gold`); } if (n > 1) { redraw(); open(id); } else shut(); } }, `Sell for ${d.gold}`) : null, el('button.btn.plain', { onclick: () => { sfx('close'); shut(); } }, 'Close')),
      el('div.acts.more', {}, el('button', { onclick: (e) => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really toss?'; return; } OD.drop(id); shut(); } }, 'Toss')), sells() ? null : el('small.dim', {}, 'Safe Room keepers buy this. Nobody knows what they do with it.'));
  };
  return el('div.rows', { style: 'gap:12px' }, el('small.dim', {}, 'None of it does anything. It’s from your fans.'), el('div.grid', {}, l.map(([id, n]) => tile(id, n, () => open(id)))));
}
