/* What you see and press in a fight: bars, moves, the closing ring. js/fight.js runs it. */
import { el, add, toast, guideSay, hush } from './ui.js'; import { icon } from './icons.js'; import { S } from '../core/save.js'; import SET from '../../content/settings.js'; import ITEMS from '../../content/items.js'; import { sfx } from '../audio.js'; import { wait } from '../util.js';
const NS = 'http://www.w3.org/2000/svg', F = SET.fights; const WORD = { perfect: 'Perfect!', good: 'Good', miss: 'Off' };
export function fightUi({ arena, size, coach }) {
  const bar = (c) => el('div.bar' + c, {}, el('i')), foeBar = bar('.theirs'), myBar = bar(''), foeName = el('div.head'), foeHp = el('div.label'), myHp = el('span'), moves = el('div.moves'), extra = el('div.extra'), tell = el('div.tell'), hurt = el('div', { id: 'hurt' }); let node = null, taps = 0;
  const at = (who) => { const [W, H] = size(); return arena.screen(arena.middle(who), W, H); };
  const ui = {
    async start(f) { node = add(el('div', { id: 'fight' }, el('div.foe', {}, el('div.t', {}, foeName, foeHp), foeBar), tell, el('div.low', {}, el('div.mine', {}, el('div.t', {}, el('span', {}, 'You'), myHp), myBar), moves, extra), hurt)); foeName.textContent = f.name; ui.bars(f); node.classList.add('busy'); await wait(.9); },
    bars(f) { foeBar.firstChild.style.width = f.hp / f.max * 100 + '%'; foeHp.textContent = `Lv ${f.level}  ·  ${Math.ceil(f.hp)}`; myBar.firstChild.style.width = f.mine / f.myMax * 100 + '%'; myBar.classList.toggle('low', f.mine / f.myMax < .3); myHp.textContent = `${Math.ceil(f.mine)} / ${f.myMax}`; },
    choose(f) {
      return new Promise((ok) => { node.classList.remove('busy'); const go = (p) => { sfx('tap'); node.classList.add('busy'); hush(); ok(p); };
        moves.replaceChildren(...f.moves.map((m) => el('button.move', { disabled: !!f.rest[m.id], onclick: () => go({ move: m }) }, el('div.head', {}, m.name), el('small', {}, f.rest[m.id] ? `Ready in ${f.rest[m.id]}` : m.about))));
        const sn = Object.entries(S.snacks).filter(([k, n]) => n > 0 && ITEMS.snacks[k]).sort((a, b) => ITEMS.snacks[a[0]].heals - ITEMS.snacks[b[0]].heals)[0]; extra.replaceChildren(el('button.btn.plain.small', { disabled: !sn || f.mine >= f.myMax, onclick: () => go({ snack: sn[0] }) }, icon('can'), sn ? `${ITEMS.snacks[sn[0]].name} ×${sn[1]}` : 'No snacks'), el('button.btn.plain.small', { disabled: f.easy, onclick: () => go({ run: true }) }, icon('run'), 'Run')); if (coach && f.turns === 0) guideSay(coach.id, coach.pick, { next: null }); }); },
    ring({ kind, seconds, label }) {
      hush(); if (kind === 'strike') arena.over(.01, () => {}); const p = at(kind === 'strike' ? 'foe' : 'hero'), R = 54, svg = document.createElementNS(NS, 'svg'); svg.id = 'ring'; svg.setAttribute('viewBox', '-160 -160 320 320'); svg.style.left = p.x + 'px'; svg.style.top = p.y + 'px'; svg.style.setProperty('--rc', kind === 'strike' ? 'var(--ink-acid)' : 'var(--ink-red)'); svg.innerHTML = `<circle class="goal" r="${R}"/><circle class="move" r="150"/><text y="9">${kind === 'strike' ? 'Tap!' : 'Dodge!'}</text>`; const mv = svg.querySelector('.move'), tx = svg.querySelector('text'); node.append(svg);
      if (coach && taps < 2) { taps++; tx.textContent = kind === 'strike' ? 'Wait…' : 'Wait…'; }
      return new Promise((ok) => { const t0 = performance.now(), auto = S.settings.autoTiming; let done = false; const end = (off) => { if (done) return; done = true; removeEventListener('pointerdown', tap, true); svg.classList.add('hit'); setTimeout(() => svg.remove(), 90); ok(off); }, tap = (e) => { e.preventDefault(); end(Math.abs((performance.now() - t0) / 1000 / seconds - 1)); }; setTimeout(() => addEventListener('pointerdown', tap, true), 60);
        const step = () => { if (done) return; const k = (performance.now() - t0) / 1000 / seconds; if (auto && k >= 1 - F.perfect * 1.4) return end(F.perfect * 1.4); if (k > (kind === 'dodge' ? 1.06 : 1.32)) return end(1); mv.setAttribute('r', String(Math.max(20, R + (1 - k) * 100))); if (k > 1 - F.good && tx.textContent === 'Wait…') tx.textContent = 'Now!'; if (Math.abs(k - 1) < F.perfect) svg.classList.add('hit'); else svg.classList.remove('hit'); requestAnimationFrame(step); }; step(); });
    },
    grade(g) { if (g === 'miss') return; const n = el('div.head.grade', { style: `color:var(--ink-${g === 'perfect' ? 'acid' : 'bone'})` }, WORD[g]); node.append(n); setTimeout(() => n.remove(), 800); },
    tell(t) { tell.replaceChildren(t ? el('span', {}, t) : ''); }, say(t) { toast(t, 2); return wait(1.1); }, pause: wait,
    hit(g, crit) { sfx(crit ? 'crit' : g === 'miss' ? 'miss' : g === 'perfect' ? 'perfect' : 'hit'); buzz(g === 'perfect' || crit ? 40 : 15); },
    hurt(k) { sfx('hurt'); buzz(60); hurt.animate([{ opacity: Math.min(1, .35 + k * 2) }, { opacity: 0 }], 420); },
    float(who, text, cls) { const p = at(who), n = el('div.float.' + cls, { style: `left:${p.x + (Math.random() - .5) * 50}px;top:${p.y - 30 - Math.random() * 30}px` }, String(text)); node.append(n); if (cls === 'heal') sfx('heal'); if (cls === 'dodge') sfx('dodge'); setTimeout(() => n.remove(), 960); },
    end() { node?.remove(); node = null; hush(); },
  }; return ui;
}
export const buzz = (ms) => { try { if (S.settings.sound) navigator.vibrate?.(ms); } catch (e) { } };
