/* Drawings for the social screens: icons, guild crests, stickers. All original, all code. */
import { okCrest } from './guild.js';
const P = {
  eye: '<path fill-rule="evenodd" d="M1 12C5 5.500 9 4 12 4s7 1.500 11 8c-4 6.500-8 8-11 8s-7-1.500-11-8zm11-4.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z"/>',
  eyeShut: '<path d="M1 9c4 5 8 6 11 6s7-1 11-6l1 2-3 3.500 2 2.500-2 1.500-2-2.500-3 1.200.6 3-2.400.5-.7-3h-3l-.7 3-2.400-.5.6-3-3-1.200-2 2.500-2-1.500 2-2.500L0 11z"/>',
  people: '<circle cx="9" cy="8" r="4"/><path d="M1.5 21c0-9 15-9 15 0z"/><circle cx="18" cy="9.5" r="3"/><path d="M17.8 14c3.5-.4 5.2 2.5 5.2 7h-4.5c0-3-.6-5.4-2-6.6z"/>',
  party: '<path d="M4 3h16v9c0 5-4 8-8 10-4-2-8-5-8-10z"/><path d="M8 11l3 3 5-6" fill="none" stroke="var(--ink-black)" stroke-width="2.6"/>',
  guild: '<path d="M3 21V8l4-2V3h2v3l3-2 3 2V3h2v3l4 2v13h-7v-6h-4v6z"/>',
  chats: '<path d="M2 4h20v13H11l-6 5v-5H2z"/><path d="M6 9h12M6 13h8" stroke="var(--ink-black)" stroke-width="2.2"/>',
  trade: '<path d="M2 8h13V3l7 7-7 7v-5H2zM22 17H9v5l-7-6 7-6" opacity=".95"/>',
  top: '<path d="M6 2h12v3h4c0 6-2 8-5 8.5-1 2-2.5 3-4 3.3V19h4v3H7v-3h4v-2.2c-1.5-.3-3-1.3-4-3.3C4 13 2 11 2 5h4z"/>',
  gift: '<path d="M2 9h20v4H2zM4 14h7v8H4zM13 14h7v8h-7zM12 8C5 9 5 2 9 3c2 .5 3 5 3 5s1-4.5 3-5c4-1 4 6-3 5z"/>',
  star: '<path d="M12 1l3.2 7.2 7.8.8-5.9 5.2 1.7 7.8L12 18l-6.8 4 1.7-7.8L1 9l7.8-.8z"/>',
  pin: '<path d="M12 23C6 15 4 12 4 9a8 8 0 0116 0c0 3-2 6-8 14z"/><circle cx="12" cy="9" r="3" fill="var(--ink-black)"/>',
  coins: '<ellipse cx="12" cy="6" rx="9" ry="4"/><path d="M3 9c0 5 18 5 18 0v3c0 5-18 5-18 0zM3 15c0 5 18 5 18 0v3c0 5-18 5-18 0z"/>',
  bunks: '<path d="M2 3h3v3h14V3h3v18h-3v-2H5v2H2zM5 9v2h14V9zM5 14v2h14v-2z" fill-rule="evenodd"/>',
  racks: '<path d="M2 3h20v3H2zM2 18h20v3H2zM6 7h3v10H6zM15 7h3v7h2v3h-7v-3h2z"/>',
  yard: '<path d="M10.5 9h3v13h-3zM4 10h16v3H4z"/><circle cx="12" cy="5" r="3.8"/>',
  cross: '<path d="M8.5 2h7v6.5H22v7h-6.5V22h-7v-6.5H2v-7h6.5z"/>',
  camera: '<path d="M2 6h14v12H2zM17 10l6-4v12l-6-4z"/><circle cx="9" cy="12" r="3.2" fill="var(--ink-black)"/>',
  chest: '<path d="M2 11C2 5 5 3 8 3h8c3 0 6 2 6 8h-8V9h-4v2zM2 13h8v3h4v-3h8v8H2z"/>',
  lock: '<path d="M6 10V7a6 6 0 0112 0v3h2v12H4V10zm3 0h6V7a3 3 0 00-6 0z" fill-rule="evenodd"/>',
  crown: '<path d="M2 6l5.5 5L12 3l4.5 8L22 6l-2 14H4z"/>',
  sword: '<path d="M20 1l3 3-12 12 2 2-2 2-3-3-4 5-3-3 5-4-3-3 2-2 2 2z"/>',
  gear: '<path d="M10 1h4l.6 3 2.7 1.5L20.2 4.6l2 3.5-2.2 2v3.8l2.2 2-2 3.5-2.9-.9L14.6 20l-.6 3h-4l-.6-3-2.7-1.5-2.9.9-2-3.5 2.2-2v-3.8l-2.2-2 2-3.5 2.9.9L9.4 4zM12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z" fill-rule="evenodd"/>',
};
export const icon = (id, size = 22) => `<svg class="sxI" viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true">${P[id] || P.star}</svg>`;
/* ---------- crests: a torn-edged banner with one icon ---------- */
const CREST = {
  shield: '<path d="M32 18l14 5v11c0 9-7 14-14 18-7-4-14-9-14-18V23z"/>', skull: '<path d="M32 17c-10 0-15 6-15 14 0 5 3 8 6 9v6h18v-6c3-1 6-4 6-9 0-8-5-14-15-14z"/><circle cx="26" cy="31" r="4" fill="A"/><circle cx="38" cy="31" r="4" fill="A"/><path d="M29 41v5M35 41v5" stroke="A" stroke-width="2.5"/>',
  crown: '<path d="M16 24l9 8 7-13 7 13 9-8-4 22H20z"/>', eye: '<path d="M14 33c10-16 26-16 36 0-10 16-26 16-36 0z"/><circle cx="32" cy="33" r="7" fill="A"/><circle cx="32" cy="33" r="3"/>',
  sword: '<path d="M46 17l3 3-19 19 4 4-3 3-5-5-7 8-3-3 8-7-5-5 3-3 4 4z"/>', flame: '<path d="M33 15c2 9 13 12 13 23 0 8-6 13-14 13s-14-5-14-13c0-6 4-9 5-14 3 2 4 5 4 8 4-4 6-9 6-17z"/>',
  tv: '<path d="M16 24h13l-6-7 3-2 6 7 6-7 3 2-6 7h13v24H16z"/><path d="M21 29h16v14H21z" fill="A"/>', rat: '<path d="M14 40c0-10 8-14 16-14 2-5 9-5 9 0 6 2 11 7 11 11l-6 5H20c4 5 14 6 26 5v3c-17 2-32-1-32-10z"/><circle cx="41" cy="34" r="2" fill="A"/>',
  key: '<path d="M24 18a10 10 0 019 14l16 11-3 5-5-3-3 4-4-3 3-4-7-5a10 10 0 11-6-19z"/><circle cx="24" cy="28" r="4" fill="A"/>', star: '<path d="M32 15l5 12 13 1-10 8 3 13-11-7-11 7 3-13-10-8 13-1z"/>',
};
export function crest(c, size = 56) {
  const k = okCrest(c), a = k.a, b = k.b; return `<svg class="sxCrest" viewBox="0 0 64 72" width="${size}" height="${Math.round(size * 1.125)}" aria-hidden="true"><path d="M5 5l54-2 1 55-9-3-6 11-13-7-12 9-8-11-9 4z" fill="var(--ink-black)"/><path d="M8 8l48-2 1 46-7-2-6 10-12-7-11 8-7-10-7 3z" fill="${a}"/><path d="M8 8l48-2 .2 6L8 15z" fill="#000" opacity=".22"/><g fill="${b}">${(CREST[k.i] || CREST.shield).replace(/"A"/g, `"${a}"`)}</g></svg>`;
}
/* ---------- stickers: a rubbery little microphone fellow, the show's crowd ---------- */
const EY = { happy: '<path d="M36 44q5-7 10 0M56 44q5-7 10 0" class="l"/>', grin: '<circle cx="41" cy="43" r="4.5"/><circle cx="61" cy="43" r="4.5"/>', wow: '<circle cx="41" cy="42" r="7" class="w"/><circle cx="61" cy="42" r="7" class="w"/><circle cx="41" cy="43" r="2.5"/><circle cx="61" cy="43" r="2.5"/>', sleep: '<path d="M35 43h12M55 43h12" class="l"/>', wink: '<circle cx="41" cy="43" r="4.5"/><path d="M56 44q5-6 11 0" class="l"/>', fierce: '<path d="M34 36l13 6M68 36l-13 6" class="l"/><circle cx="42" cy="46" r="3.5"/><circle cx="60" cy="46" r="3.5"/>', sad: '<path d="M35 38l10-3M67 38l-10-3" class="l"/><circle cx="41" cy="45" r="4"/><circle cx="61" cy="45" r="4"/><path d="M66 50q4 7 0 9t0-9z" fill="#23e5e8"/>', proud: '<path d="M35 42q6 5 12 0M55 42q6 5 12 0" class="l"/>' };
const MO = { happy: '<path d="M41 54q10 12 20 0z" fill="#ff2b84"/>', grin: '<path d="M38 53h26q-3 13-13 13T38 53z" class="w"/><path d="M45 53v11M51 53v13M57 53v11" stroke-width="2"/>', wow: '<ellipse cx="51" cy="60" rx="7" ry="8" fill="#ff2b84"/>', sleep: '<path d="M46 58h10" class="l"/>', wink: '<path d="M42 55q9 8 18 0" class="l"/>', fierce: '<path d="M40 60l5-5 5 5 5-5 5 5" class="l"/>', sad: '<path d="M42 62q9-10 18 0" class="l"/>', proud: '<path d="M43 56q9 6 17-1" class="l"/>' };
const PR = { wave: '<path d="M86 40l8-14 7 4-7 16z" fill="C"/><path d="M80 26l-4-6M90 18v-7" class="l"/>', star: '<path d="M88 14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffb71a"/>', heart: '<path d="M88 42c-14-10-15-18-8-21 4-1 7 1 8 5 1-4 4-6 8-5 7 3 6 11-8 21z" fill="#ff2b84"/>', spark: '<path d="M88 12l3 11 11 3-11 3-3 11-3-11-11-3 11-3z" fill="#ecff2e"/>', zzz: '<path d="M78 34h9l-9 10h9M90 14h12L90 28h12" class="l"/>', swap: '<path d="M74 22h18v-6l10 9-10 9v-6H74z" fill="#35ff72"/>', bolt: '<path d="M92 8L76 30h10l-5 18 18-25H89z" fill="#ecff2e"/>', skull: '<path d="M88 12c-10 0-13 6-13 12 0 5 3 7 5 8v6h16v-6c2-1 5-3 5-8 0-6-3-12-13-12z" class="w"/><circle cx="83" cy="25" r="3"/><circle cx="93" cy="25" r="3"/>', box: '<path d="M74 24l14-8 14 8v16l-14 8-14-8z" fill="#ffb71a"/><path d="M74 24l14 7 14-7M88 31v17" class="l"/>', crown: '<path d="M32 18l9 8 10-15 10 15 9-8-4 18H36z" fill="#ffb71a"/>', rat: '<path d="M72 40c0-10 8-13 14-13 2-6 9-5 9 0 4 2 8 6 8 9l-6 5H72z" fill="#8f8198"/><circle cx="95" cy="34" r="1.5"/>', stairs: '<path d="M74 46V36h8v-8h8v-8h12v26z" fill="#23e5e8"/>' };
export function sticker(s, size = 100) {
  if (!s) return ''; const c = /^#[0-9a-f]{6}$/i.test(s.colour) ? s.colour : '#ffb347', label = String(s.label).replace(/[<>&]/g, '');
  return `<svg class="sxSt" viewBox="0 0 108 112" width="${size}" height="${Math.round(size * 1.037)}" role="img" aria-label="${label}"><g stroke="#0c080d" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="#0c080d"><path d="M40 78h22l4 14H36z" fill="#2f1f3a"/><path d="M20 48c0-22 13-36 31-36s31 14 31 36-13 34-31 34-31-12-31-34z" fill="${c}"/><path d="M76 34c8 20-3 42-22 47 18 2 28-13 28-33 0-6-2-10-6-14z" fill="#0c080d" opacity=".28" stroke="none"/>${EY[s.face] || EY.happy}${MO[s.face] || MO.happy}${(PR[s.prop] || '').replace(/"C"/, `"${c}"`)}</g><g transform="rotate(-3 54 98)"><rect x="4" y="86" width="100" height="22" fill="#0c080d"/><text x="54" y="102.5" text-anchor="middle" font-size="${label.length > 11 ? 13 : 16}" fill="#fff2d2" font-family="'Protest Strike',Impact,sans-serif">${label}</text></g><style>.sxSt .l{fill:none}.sxSt .w{fill:#fff2d2}</style></svg>`;
}
