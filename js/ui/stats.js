/* The Stats screen, resting, and the three bars. Words and numbers: content/stats.js. Guide: docs/STATS.md */
import { marksPanel } from './magic.js'; import { el, icon, sheet, toast, add, root } from './ui.js'; import { S, save } from '../core/save.js'; import * as ST from '../core/stats.js'; import STATS from '../../content/stats.js'; import SPELLS from '../../content/spells.js'; import { sfx } from '../audio.js'; import { wait } from '../util.js';
/* boxes on the Stats screen, under the bars: STATS_PANELS.push(() => node) */
export const STATS_PANELS = [];
const ink = (c) => `var(--ink-${c})`, r0 = (n) => Math.round(n);
export const mins = (ms) => { const m = Math.max(1, Math.ceil(ms / 6e4)); return m === 1 ? '1 minute' : `${m} minutes`; };
/* like el(): lists are fine and empty things are left out */
export const fill = (n, ...kids) => n.replaceChildren(...kids.flat(2).filter((k) => k != null && k !== false));
/* { icon, name, now, most, cls } of the three bars */
export const bars = () => [['heart', 'Health', ST.health(), ST.maxHealth(), 'hp'], ['bolt', 'Stamina', ST.stamina(), ST.maxStamina(), 'st'], ['spark', 'Mana', ST.mana(), ST.maxMana(), 'mp']];
const barRow = ([ic, n, v, m, c]) => el('div.vital.' + c, {}, icon(ic), el('span.label', {}, n), el('div.bar.' + c, {}, el('i', { style: `width:${m ? v / m * 100 : 0}%` })), el('b', {}, `${Math.ceil(v)} / ${m}`));

/* ---------- the five stats. Points stay yours until Confirm ---------- */
export function statsScreen({ inRoom = () => false } = {}) {
  let plan = {}; const used = () => Object.values(plan).reduce((a, b) => a + b, 0), left = () => ST.pointsLeft() - used(), body = el('div.rows.statsheet', { style: 'gap:12px' });
  const foot = el('div.acts', {}); let hold = 0;
  const change = (k, d) => { const n = (plan[k] || 0) + d; if (n < 0 || (d > 0 && left() < 1)) return false; plan[k] = n; draw(); return true; };
  /* hold the button to keep going */
  const press = (k, d) => ({ onpointerdown: (e) => { e.preventDefault(); clearInterval(hold); if (!change(k, d)) return; sfx('tap'); let n = 0; hold = setInterval(() => { if (++n > 4) for (let i = 0; i < (n > 24 ? 5 : 1); i++) if (!change(k, d)) return clearInterval(hold); }, 90); }, onclick: (e) => { if (e.detail === 0) change(k, d); } });   // detail 0 = a keyboard
  const stop = () => clearInterval(hold); addEventListener('pointerup', stop); addEventListener('pointercancel', stop);
  const spells = (from, to) => Object.values(SPELLS).filter((s) => s.needs > from && s.needs <= to).map((s) => s.name);
  function row(k) {
    const D = STATS.stats[k], now = ST.stat(k), v = now + (plan[k] || 0), eff = Object.entries(D.gives), next = Object.values(SPELLS).filter((s) => k === 'intelligence' && s.needs > v).sort((a, b) => a.needs - b.needs)[0], learned = k === 'intelligence' ? spells(now, v) : [];
    return el('div.statrow', { style: `--sc:${ink(D.colour)}` }, el('div.t', {}, icon(D.icon), el('div.g', {}, el('div.head', {}, D.name)), el('button.pm', { 'aria-label': `One less ${D.name}`, disabled: !plan[k], ...press(k, -1) }, '−'), el('b' + (plan[k] ? '.up' : ''), {}, String(v)), el('button.pm', { 'aria-label': `One more ${D.name}`, disabled: left() < 1, ...press(k, 1) }, '+')), el('small', {}, D.about),
      el('ul', {}, eff.map(([e]) => { const E = STATS.effects[e], a = ST.effectAt(e, now), b = ST.effectAt(e, v), c = ST.effectAt(e, v + 1), plus = !E.whole, full = E.most && b >= E.most; return el('li' + (b !== a ? '.up' : b ? '' : '.zero'), {}, b ? ST.words(e, b, plus) : ST.words(e, 0).replace(/^\S+ /, '').replace(/^./, (x) => x.toUpperCase()), full ? el('span', {}, ' the most it can be') : left() > 0 && c !== b ? el('span', {}, ` next ${ST.amount(e, c, plus)}`) : null); }), learned.length ? el('li.up', {}, `New spell: ${learned.join(', ')}`) : null),
      el('div.from', {}, ST.parts(k).map(([n, a]) => `${a} ${n}`).join(' · '), next ? el('span', {}, ` · ${next.name} at ${next.needs}`) : null));
  }
  function draw() {
    const all = ST.pointsAll(), can = ST.pointsLeft(), spent = all - can, b = ST.boosts();
    fill(body, el('div.points' + (left() ? '.have' : ''), {}, el('b', {}, String(left())), el('div', {}, el('div.head', {}, left() === 1 ? 'point to spend' : 'points to spend'), el('small', {}, can ? 'Put them anywhere. Nothing is final until you confirm.' : `You get ${STATS.perLevel} more at level ${S.hero.level + 1}.`))),
      el('div.vitals', {}, bars().map(barRow)), b.length ? el('div.panel', {}, b.map((x) => el('div', {}, el('b', {}, x.name), el('span.dim', {}, ` wears off in ${mins(x.until - Date.now())}`)))) : null,
marksPanel(),       STATS_PANELS.map((f) => f()), ST.STAT_IDS.map(row), can > 0 ? el('button.link', { style: 'justify-self:start', onclick: () => { sfx('tap'); let k = 0; const ids = [...ST.STAT_IDS]; while (left() > 0) { ids.sort((x, y) => ST.stat(x) + (plan[x] || 0) - ST.stat(y) - (plan[y] || 0)); k = ids[0]; plan[k] = (plan[k] || 0) + 1; } draw(); } }, 'Share them out for me') : null,
      spent && STATS.takeBack !== 'never' ? (STATS.takeBack === 'anywhere' || inRoom() ? el('button.link', { style: 'justify-self:start', onclick: (e) => { if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = `Tap again to take back all ${spent} points`; return; } ST.takeBack(); plan = {}; save(true); sfx('close'); draw(); } }, 'Take my points back') : el('p.dim', {}, 'Changed your mind about old points? You can take them back in any Safe Room, for free.')) : null);
    const n = used(); foot.replaceChildren(...(n ? [el('button.btn.plain', { onclick: () => { plan = {}; sfx('tap'); draw(); } }, 'Undo'), el('button.btn', { onclick: () => { if (ST.spend(plan)) { plan = {}; save(true); sfx('level'); toast('Done. You feel different'); } draw(); } }, `Confirm ${n}`)] : [])); s?.node.classList.toggle('planning', !!n);
  }
  let s = null; draw(); s = sheet({ title: 'Stats', body, foot, onclose: () => { stop(); removeEventListener('pointerup', stop); removeEventListener('pointercancel', stop); } }); return s;
}

/* ---------- resting: a screen that says what you'll get, then a short sit-down ---------- */
/* extra: (close) => a row to add, or nothing (sleeping until the floor's next day) */
export function restScreen({ done, extra }) {
  const w = ST.healWait(), hurt = ST.health() < ST.maxHealth(), all = STATS.rest.healEveryMinutes, line = !hurt ? 'You’re in one piece, so your next full heal stays saved for later.' : w ? `Your stamina and mana come back. You were patched up a little while ago, so a rest heals you again in ${mins(w)}.` : `Your stamina and mana come back, and you’re healed completely. After that, a rest heals you again in ${all} minutes.`;
  const s = sheet({ title: 'Rest', body: el('div.rows', { style: 'gap:16px;font-size:18px' }, el('div.vitals', {}, bars().map(barRow)), el('p', {}, line), hurt && w ? el('p.dim', {}, 'Food and potions still work, and health comes back slowly while you walk around.') : null, extra?.(() => s.close())), foot: el('button.btn', { onclick: async () => {
    s.close(); const before = bars(), box = el('div.vitals'), n = add(el('div', { id: 'resting', role: 'status' }, el('div.zz', {}, el('span', {}, 'z'), el('span', {}, 'z'), el('span', {}, 'z')), el('div.title', {}, 'Resting'), box)); box.append(...before.map(barRow)); const r = ST.rest(); save(true); await wait(.35);
    bars().forEach(([, , v, m], i) => { const q = box.children[i]; q.querySelector('i').style.width = `${m ? v / m * 100 : 0}%`; q.querySelector('b').textContent = `${Math.ceil(v)} / ${m}`; }); sfx('heal'); await wait(root.closest('.calm') || document.documentElement.classList.contains('calm') ? 1 : STATS.rest.seconds); n.classList.add('out'); setTimeout(() => n.remove(), 300); done(r);
  } }, 'Sit down') }); return s;
}
