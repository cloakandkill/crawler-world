/* =====================================================================
   THE KEEPER'S COUNTER: the screen you get by talking to the hob in a Safe
   Room. The room stays in view at the top; the menu slides up below it.
   What's sold and said: content/food.js · the sums: js/systems/food.js
   How it looks: css/shop.css · guide: docs/ADD-FOOD.md

   Something else to sell or do here? Add a tab from anywhere:
     import { SHOP_TABS } from './ui/shop.js';
     SHOP_TABS.push({ id: 'sell', label: 'Sell', draw: (room, tools) => node });
       when: () => true or false says whether the tab is there (left out = always).
   room = { room, place, def }. tools = { redraw(), say(text), purse() }.
   ===================================================================== */
import { el, add, sheet, icon, hudTick } from './ui.js';
import { fmt, pick } from '../util.js';
import { S } from '../core/save.js';
import { gold } from '../systems/gold.js';
import * as FOOD from '../systems/food.js';
import { RULES } from '../../content/food.js';
import { foodPic } from '../view/food-art.js';
import { into } from '../view/snap.js';
import { sfx } from '../audio.js';

export const SHOP_TABS = [];

const COIN = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#ffb71a" stroke="#0c080d" stroke-width="2.5"/><path d="M12 5.500l2 4.200 4.500.6-3.300 3.200.8 4.500-4-2.200-4 2.200.8-4.500L5.500 10.300l4.500-.6z" fill="#0c080d"/></svg>';
/* "12 gold" with a coin in place of the word */
export const coins = (n, cls = '') => el('span.coins' + cls, { 'aria-label': `${n} gold`, html: COIN + `<b>${fmt(n)}</b>` });
const picture = (id) => el('img.dish', { src: foodPic(id), alt: '' });
const does = (id) => el('span.does', {}, FOOD.effects(id).map(([kind, text]) => el('i.' + kind, {}, text)));
const verb = (id) => (FOOD.dish(id).kind === 'drink' ? 'Drink' : 'Eat');

/* where = { room, place, def, view, face, gift }: gift = { say, got }: the day's free drink, or null */
export function open(where) {
  const { room, def, view, face, gift } = where, K = def.keeper; let chosen = null, count = 1, tab = 'food', busy = 0;
  const visits = (S.shop ||= {}).visits ||= {}, first = !visits[room]; visits[room] = (visits[room] || 0) + 1;

  /* ---------- the keeper talks. Tap for small talk ---------- */
  const words = el('span.txt'), purse = el('div.purse'), body = el('div.rows'), panel = el('div.detail.off'), tabs = el('div.shoptabs');
  const talk = el('button.talk', { style: `--sc:${def.sign.colour}`, onclick: () => { sfx('tap'); say(pick(K.lines)); } }, into(el('img', { alt: '' }), face), el('span.label.who', {}, K.name), words);
  const say = (text) => { words.textContent = text; talk.classList.remove('new'); talk.offsetWidth; talk.classList.add('new'); };
  const money = (changed) => { purse.replaceChildren(coins(gold())); if (changed) { purse.classList.remove('spent'); purse.offsetWidth; purse.classList.add('spent'); } };

  /* ---------- the menu ---------- */
  const poor = (id) => FOOD.price(room, id) > gold();
  const row = (id) => el('button.row.food' + (poor(id) ? '.poor' : ''), { onclick: () => choose(id) }, picture(id), el('div.g', {}, el('div.head', {}, FOOD.dish(id).name), does(id)), FOOD.owned(id) ? el('span.own', { 'aria-label': `You carry ${FOOD.owned(id)}` }, '×' + FOOD.owned(id)) : null, coins(FOOD.price(room, id)));
  function today(id) {
    const left = FOOD.left(room, id); return el('button.special' + (poor(id) ? '.poor' : '') + (left ? '' : '.gone'), { onclick: () => choose(id) }, el('span.kick', {}, left ? 'Today only' : 'Sold out'), picture(id), el('div.g', {}, el('div.head', {}, FOOD.dish(id).name), does(id), el('small', {}, left ? `${left} left for you` : 'Something else tomorrow')),
      el('span.pay', {}, el('s', {}, fmt(FOOD.price(room, id, { full: true }))), coins(FOOD.price(room, id))));
  }
  function draw() {
    money(); const M = FOOD.menu(room), other = SHOP_TABS.find((t) => t.id === tab), b = FOOD.boostNow(), all = [{ id: 'food', label: 'Food and drink' }, ...SHOP_TABS.filter((t) => !t.when || t.when() || t.id === tab)];
    tabs.replaceChildren(...(all.length > 1 ? all.map((t) => el('button' + (t.id === tab ? '.on' : ''), { onclick: () => { sfx('tap'); tab = t.id; close(); draw(); } }, t.label)) : []));
    if (other) return body.replaceChildren(other.draw({ room, place: where.place, def }, { redraw: draw, say, purse: () => money(true) }));
    body.replaceChildren(...[b ? el('div.boost', {}, icon('bolt'), `${b.name}: ${b.left} min left. Another boost takes its place`) : null, M.special ? today(M.special) : null, el('div.label.dim', { style: 'margin-top:6px' }, M.title), ...M.list.map(row)].filter(Boolean));
  }

  /* ---------- one dish, big ---------- */
  const close = () => { chosen = null; panel.classList.add('off'); };
  function choose(id) { sfx('open'); chosen = id; count = 1; detail(); }
  function detail() {
    const id = chosen, d = FOOD.dish(id), each = FOOD.price(room, id), left = FOOD.left(room, id), most = Math.max(1, Math.min(RULES.tapMost, left, RULES.carryMost - FOOD.owned(id))); count = Math.min(count, most);
    const total = each * count, short = each - gold(), step = (n) => el('button.step', { 'aria-label': n > 0 ? 'One more' : 'One less', disabled: n > 0 ? count >= most || each * (count + 1) > gold() : count <= 1, onclick: () => { sfx('tap'); count += n; detail(); } }, n > 0 ? '+' : '−');
    /* one plain sentence about whatever is in the way */
    const note = !left ? 'Sold out for today.' : short > 0 ? `You need ${short} more gold.` : !FOOD.useful(id) ? (d.hereOnly ? 'You don’t need this right now.' : 'You don’t need it now. It keeps.') : d.hereOnly ? 'Only served here, so it’s cheaper.' : FOOD.owned(id) >= RULES.carryMost ? `You carry ${RULES.carryMost}. That’s the most they’ll sell you.` : '';
    panel.replaceChildren(...[el('div.top', {}, picture(id), el('div', {}, el('div.head', { style: 'font-size:25px' }, d.name), does(id), el('p', {}, d.about))), el('div.note' + (short > 0 || !left ? '.bad' : ''), {}, note || (FOOD.owned(id) ? `You carry ${FOOD.owned(id)}.` : `${verb(id)} it here, or take it with you for a fight.`)),
      d.hereOnly ? null : el('div.many', {}, step(-1), el('b', {}, String(count)), step(1), el('button.btn.plain.take', { disabled: !left || total > gold() || FOOD.owned(id) + count > RULES.carryMost, onclick: () => pay(false) }, el('span', {}, 'Take away'), coins(total))),
      el('div.acts', {}, el('button.btn.plain', { onclick: () => { sfx('close'); close(); } }, 'Back'), el('button.btn', { disabled: !left || short > 0 || !FOOD.useful(id), onclick: () => pay(true) }, el('span', {}, `${verb(id)} here`), coins(each)))].filter(Boolean)); panel.classList.remove('off');
  }
  const floats = (text, bag) => { const f = el('div.gain' + (bag ? '.bag' : ''), { role: 'status' }, text); add(f); setTimeout(() => f.remove(), 1500); };
  /* two quick taps are two purchases only when the first dish has landed */
  function pay(here) {
    if (performance.now() < busy) return; const id = chosen, r = FOOD.buy(room, id, { n: count, here });
    if (!r.ok) { sfx('miss'); say(FOOD.line(room, { broke: 'broke', full: 'full', gone: 'gone' }[r.why] || 'full')); draw(); return detail(); }
    busy = performance.now() + 650; sfx('coin'); setTimeout(() => sfx(here ? 'munch' : 'card'), here ? 950 : 500); view?.serve(id, here); say(FOOD.line(room, !FOOD.left(room, id) ? 'gone' : here ? 'eat' : 'buy')); count = 1; draw(); money(true); detail(); hudTick();
    const got = here ? [r.got?.health && `+${r.got.health} health`, r.got?.stamina && `+${r.got.stamina} stamina`, r.got?.mana && `+${r.got.mana} mana`].filter(Boolean).join('  ') : `+${r.n} in your bag`; if (got) floats(got, !here);
  }

  const s = sheet({ cls: '.shop', body: el('div.counter', {}, talk, tabs, body), back: 'Thanks, bye', onclose: () => { purse.remove(); view?.shopping(false); } }); s.node.append(panel); add(purse);
  view?.shopping(true); say(gift?.say || FOOD.line(room, first ? 'hello' : 'back')); if (gift) floats(gift.got, true); draw(); return s;
}
