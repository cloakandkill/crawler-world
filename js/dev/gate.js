/* DEVMODE: the way in. Hold the Viewer Count, type the word. Nothing else of devmode is loaded
   until then, except on a phone where it's already open. Guide: docs/DEVMODE.md */
import { DEV, setDev } from './flag.js'; import { el, sheet, toast } from '../ui/ui.js'; import { sfx } from '../audio.js';
let G = null, holdMs = 3000, main = null;
const open = async (how) => { if (!main && how.panel) toast('Opening…', 2); main ||= import('./main.js'); (await main).start(G, how); };
export function gate(game) {
  G = game; const box = document.getElementById('live'); if (!box) return; let timer = null, bar = null, held = false, x = 0, y = 0;
  const stop = () => { clearTimeout(timer); timer = null; bar?.remove(); bar = null; };
  const start = () => {   // a line fills up along the bottom of the counter
    bar = el('i', { style: 'position:absolute;left:0;bottom:0;height:5px;width:100%;background:var(--ink-acid);transform-origin:left;pointer-events:none' }); const wait = 350; box.append(bar);
    bar.animate?.([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: holdMs - wait, delay: wait, fill: 'both' });
    timer = setTimeout(() => { stop(); held = true; G.g.buzz(60); sfx('open'); DEV.on ? open({ panel: true }) : ask(); }, holdMs);
  };
  box.addEventListener('contextmenu', (e) => e.preventDefault());
  box.addEventListener('pointerdown', (e) => { held = false; x = e.clientX; y = e.clientY; stop(); start(); });
  box.addEventListener('pointermove', (e) => { if (timer && Math.hypot(e.clientX - x, e.clientY - y) > 26) stop(); });
  /* a long press can fire pointercancel by itself on Android, so only a lifted finger ends the hold */
  for (const e of ['pointerup', 'touchend']) addEventListener(e, stop, true); document.addEventListener('visibilitychange', stop);
  /* the tap that ends a hold isn't a tap on the counter */
  box.parentElement.addEventListener('click', (e) => { if (held && box.contains(e.target)) { held = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  import('../../content/devmode.js').then((m) => { holdMs = m.default.holdSeconds * 1000; }).catch(() => {});
  if (DEV.on) open({ boot: true });
}
async function ask() {
  if (document.querySelector('.sheet')) return; const { default: D } = await import('../../content/devmode.js');
  const tidy = (t) => String(t).trim().toLowerCase(), go = () => { if (tidy(field.value) !== tidy(D.word)) { field.value = ''; return toast('That’s not the word'); } field.blur(); s.close(); setDev({ on: true, slot: 'real' }); open({ panel: true, first: true }); };
  const field = el('input', { id: 'devword', type: 'text', autocomplete: 'off', autocapitalize: 'none', spellcheck: false, enterKeyHint: 'go', 'aria-label': 'The word', placeholder: 'The word', style: 'width:100%;min-height:56px;padding:0 14px;font:700 20px var(--font-text);color:var(--ink-bone);background:var(--ink-night);border:3px solid #56406a;border-radius:var(--corner);user-select:text;-webkit-user-select:text', onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); go(); } } });
  const s = sheet({ title: 'Devmode', body: el('div.rows', { style: 'gap:14px' }, el('p', {}, 'Staff only. What’s the word?'), field), back: 'Never mind', foot: el('button.btn', { onclick: go }, 'Open') }); setTimeout(() => field.focus(), 60);
}
