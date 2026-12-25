/* Puts content/theme.js into CSS as --names, and swaps the loud pair when the floor's look changes. */
import THEME, { ink } from '../../content/theme.js';
const root = () => document.documentElement.style;
export function applyTheme() {
  const r = root(); for (const [k, v] of Object.entries(THEME.inks)) r.setProperty('--ink-' + k, v); for (const [k, v] of Object.entries(THEME.tiers)) r.setProperty('--tier-' + k, v); for (const [k, v] of Object.entries(THEME.fonts)) r.setProperty('--font-' + k, v);
  const p = THEME.print; r.setProperty('--tilt', p.tilt + 'deg'); r.setProperty('--drop', p.shadow + 'px'); r.setProperty('--line', p.line + 'px'); r.setProperty('--corner', p.corner + 'px'); r.setProperty('--grit', p.grit); applyPair('stone_labyrinth');
}
export function applyPair(look) { const [a, b] = THEME.pairs[look] || THEME.pairs.stone_labyrinth, r = root(); r.setProperty('--loud', ink(a)); r.setProperty('--accent', ink(b)); document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEME.inks.black); }
