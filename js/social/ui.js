/* The social screens. Each screen is a function that returns HTML; buttons carry data-do="name:arg" and the
   list at the bottom (DO) says what each one does. Words: content/social-text.js. Look: css/social.css. */
import { SOCIAL as D } from '../../content/social.js';
import { GUILDS as G } from '../../content/guilds.js';
import { STICKERS } from '../../content/stickers.js';
import { F, H, T, TH, esc, num, short, ago, left, weekEnds, card, nameOf, isOnline, seenText, isBlocked, realName, onRedraw, onAsk, ask, redraw, loadCards, toast, clean, now, pick, confirm } from './core.js';
import * as FR from './friends.js';
import * as CH from './chat.js';
import * as NR from './near.js';
import * as MT from './mates.js';
import * as TR from './trade.js';
import * as PT from './party.js';
import * as GD from './guild.js';
import * as BD from './boards.js';
import * as VT from './votes.js';
import { icon, crest, sticker } from './art.js';

const $ = (s, el = document) => el.querySelector(s);
const TABS = ['people', 'party', 'guild', 'chats', 'trade', 'top'];
let root = null, find = { q: '', r: null }, gfind = { q: '', r: null }, draft = null, form = null, board = { what: 'week', rows: null, err: 0 }, trail = [];

export function init() { onRedraw(draw); onAsk(dialog); }
export const isOpen = () => !!root && !root.classList.contains('off');
export function open(tab = F.ui.tab, view = null, arg = null) {
  if (!root) { root = document.createElement('div'); root.id = 'sx'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', T('social')); document.body.appendChild(root); root.addEventListener('click', clicked); root.addEventListener('submit', submitted); root.addEventListener('input', (e) => { if (draft && e.target.id === 'sxGold') draft.gold = e.target.value; }); }
  root.classList.remove('off'); trail = []; F.ui = { tab: TABS.includes(tab) ? tab : 'people', view, arg }; if (F.on) { loadCards([...FR.friends(), ...FR.incoming(), ...FR.outgoing(), ...(arg && view === 'person' ? [arg] : [])]); if (F.ui.tab === 'top') loadBoard(); } H().opened?.(true); draw(true);
}
export function close() { CH.close(); GD.watchChest(false); root?.classList.add('off'); H()?.opened?.(false); }
const go = (view, arg = null) => { trail.push({ ...F.ui }); F.ui = { ...F.ui, view, arg }; draw(true); };
const back = () => { CH.close(); GD.watchChest(false); const t = trail.pop(); F.ui = t || { tab: F.ui.tab, view: null, arg: null }; draw(true); };

/* ---------- numbers on the tabs and the game's Social button ---------- */
function counts() {
  if (!F.on) return {};
  const inv = Object.values(F.invites), chats = CH.list().reduce((n, c) => n + c.un, 0), won = VT.mine()?.closed ? 1 : 0;
  return { people: FR.incoming().length + FR.friends().filter(FR.giftFrom).length + VT.open().length + won, party: inv.filter((v) => v.k === 'p').length, guild: inv.filter((v) => v.k === 'g').length + (GD.can('invite') ? Object.keys(F.asks).length : 0) + (F.guild && GD.contractClaim() ? 1 : 0), chats, trade: TR.waiting().length, top: H()?.store()?.prizes?.show ? 1 : 0 };
}
export const count = () => Object.values(counts()).reduce((a, b) => a + b, 0);
export const badge = () => H()?.badge?.(count());
const dot = (n) => (n ? `<b class="dot">${n > 99 ? '99+' : n}</b>` : '');

/* ---------- pieces ---------- */
const av = (u, size = 46) => `<span class="av">${H().avatar(card(u)?.look || null, size, u)}${u !== F.UID && isOnline(u) ? '<i></i>' : ''}</span>`;
const btn = (what, words, cls = '', off = false) => `<button class="btn ${cls}" data-do="${esc(what)}" ${off ? 'disabled' : ''}>${words}</button>`;
const tint = (t) => (/^[a-z]{1,12}$/.test(t || '') ? `--c:var(--tier-${t},var(--ink-ash))` : '');
const thing = (raw) => { let x = null; try { x = H().showItem(typeof raw === 'string' ? JSON.parse(raw) : raw); } catch (e) { } return x ? `<span class="thing" style="${tint(x.tier)}">${x.icon || ''}<span>${esc(x.name)}${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></span>` : ''; };
const goods = (list, gold) => `<div class="things">${list.map(thing).join('')}${gold ? `<span class="thing" style="--c:var(--ink-amber)">${TH('trade.goldLine', { n: short(gold) })}</span>` : ''}${!list.length && !gold ? `<span class="q">${T('trade.nothing')}</span>` : ''}</div>`;
const none = (k, v = {}) => `<div class="none"><b>${TH(k + '.title', v)}</b>${TH(k + '.text', v)}</div>`;
const bar = (f, cls = '') => `<div class="bar ${cls}"><i style="width:${Math.round(Math.max(0, Math.min(1, f)) * 100)}%"></i></div>`;
const tierTag = (t) => (t ? `<span class="tag" style="background:var(--tier-${esc(t)},var(--ink-plum));color:var(--ink-black)">${esc(t)}</span>` : '');

/* ---------- friends ---------- */
const SCREENS = {
  people() {
    const m = H().me(), inc = FR.incoming(), out = FR.outgoing(), near = NR.people().filter((p) => !p.friend), sw = NR.switches(), v = VT.mine();
    const fr = FR.friends().sort((a, b) => !!FR.giftFrom(b) - !!FR.giftFrom(a) || isOnline(b) - isOnline(a) || FR.pointsOf(b) - FR.pointsOf(a) || nameOf(a).localeCompare(nameOf(b)));
    return `<div class="hero">${av(F.UID, 72)}<div class="in"><div class="q">${T('people.code')}</div><div class="code">${esc(m.code)}</div>${F.favs ? `<span class="tag pink">${T('fav.count', { n: F.favs })}</span>` : ''}</div></div>
      ${btn('bump', icon('people') + T('people.share'), 'go wide')}<p class="q" style="margin-top:8px">${T('people.shareNote')}</p>
      ${v ? voteMine(v) : ''}${VT.open().map(voteFor).join('')}
      ${inc.length ? `<h3>${T('people.requests')}</h3>${inc.map((u) => person(u, btn('accept:' + u, T('friend.accept'), 'go sm') + btn('drop:' + u, T('friend.decline'), 'sm'))).join('')}` : ''}
      <h3>${T('people.title')} <small>${T('people.gifts', { n: FR.giftsLeft() })}</small></h3>
      ${fr.length ? fr.map((u) => person(u, FR.giftFrom(u) ? btn('open:' + u, icon('gift') + T('gift.open'), 'on sm') : `<button class="sq" data-do="chat:f:${esc(u)}" aria-label="${T('person.chat')}">${icon('chats')}</button>${dot(FR.unread(u))}`)).join('') : `<p class="q">${T('people.none')}</p>`}
      <h3>${T('people.find')}</h3><form class="line" data-form="find"><input id="sxFind" maxlength="14" placeholder="${T('people.findHint')}" value="${esc(find.q)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${T('people.find')}"><button class="btn" type="submit">${T('people.search')}</button></form>
      ${find.r?.note ? `<p class="q">${esc(find.r.note)}</p>` : find.r?.ids ? find.r.ids.map((u) => person(u, FR.pairOf(u) ? '' : btn('add:' + u, T('friend.add'), 'go sm'))).join('') || `<p class="q">${T('people.nobody')}</p>` : ''}
      ${out.length ? `<h3>${T('people.asked')}</h3>${out.map((u) => person(u, btn('drop:' + u, T('friend.stop'), 'sm'))).join('')}` : ''}
      ${near.length ? `<h3>${T('people.around')}</h3>${near.map((p) => `<div class="row"><button style="display:flex;gap:11px;align-items:center;flex:1;min-width:0;text-align:left" data-do="person:${esc(p.uid)}"><span class="av">${H().avatar(p.look, 46, p.uid)}<i></i></span><span class="in"><span class="nm">${esc(p.name)}</span><span class="sub">${T('person.level', { n: p.level })}</span></span></button>${FR.pairOf(p.uid) ? '' : btn('add:' + p.uid, T('friend.add'), 'go sm')}</div>`).join('')}` : ''}
      <h3>${T('near.title')}</h3><button class="row" data-do="go:where">${icon(sw.visible ? 'eye' : 'eyeShut', 28)}<span class="in"><span class="nm">${T(sw.visible ? 'near.on' : 'near.off')}</span><span class="sub">${T(sw.visible ? 'near.onShort' : 'near.offShort')}</span></span>›</button>
      ${F.blocks.length ? `<h3>${T('people.blocked')}</h3>${F.blocks.map((u) => `<div class="row"><span class="in nm">${esc(realName(u))}</span>${btn('unblock:' + u, T('friend.unblock'), 'sm')}</div>`).join('')}` : ''}`;
  },
  person() {
    const u = F.ui.arg, c = card(u) || NR.cardOf(u), p = FR.pairOf(u), friend = FR.isFriend(u), lv = FR.level(u); if (isBlocked(u)) return none('hiddenPage'); if (!c) return `<p class="q">…</p>`;
    return `<div class="hero"><span class="av">${H().avatar(c.look || null, 104, u)}${isOnline(u) ? '<i></i>' : ''}</span><div class="in"><div class="big">${esc(clean(c.name, 14) || nameOf(u))}</div><div class="q">${esc(seenText(u))}${c.gn ? ` · ${esc(clean(c.gn, 20))}` : ''}</div>${NR.isNear(u) ? `<span class="tag green">${T('near.badge')}</span>` : ''}</div></div>
      <div class="stats"><div><b>${num(c.level, 1)}</b>${T('person.level', { n: '' }).trim()}</div><div><b>${num(c.floor)}</b>${T('person.floor', { n: '' }).trim()}</div><div><b>${short(num(c.views))}</b>${T('person.viewers')}</div></div>
      ${friend ? `<div class="nm">${esc(lv.name)}</div>${bar(lv.frac)}<p class="q">${lv.next ? TH('person.next', { n: lv.next.points - FR.pointsOf(u), name: lv.next.name }) : T('person.best')}<br>${T('person.perks', { fee: lv.tradeFee, rolls: D.gifts.rolls + lv.giftRolls })}</p>
      <div class="btns">${btn('chat:f:' + u, icon('chats') + T('person.chat'), 'go')}${btn('trade:' + u, icon('trade') + T('person.trade'))}${FR.giftFrom(u) ? btn('open:' + u, icon('gift') + T('gift.open'), 'on') : btn('gift:' + u, icon('gift') + T('person.gift'), '', !FR.canGift(u))}${btn('fav:' + u, icon('star') + T(FR.isFavorite(u) ? 'fav.take' : 'fav.give'), FR.isFavorite(u) ? 'on' : '')}
      ${F.party && !F.party.ids.includes(u) && F.party.ids.length < D.party.most ? btn('invite:p:' + u, T('person.party')) : ''}${F.guild && GD.can('invite') && !F.guild.ids.includes(u) ? btn('invite:g:' + u, T('person.guild')) : ''}</div>`
      : p ? `<p class="q">${T('people.asked')}</p>${btn('drop:' + u, T('friend.stop'), 'wide')}` : u !== F.UID && !isBlocked(u) ? btn('add:' + u, T('friend.add'), 'go wide') : ''}
      <div class="btns">${friend ? btn('unfriend:' + u, T('person.remove'), 'bad') : ''}${btn('block:' + u, T('person.block'), 'bad')}</div>`;
  },
  where() {
    const s = NR.switches(), sw = (what, on, name, note, off) => `<div class="row"><div class="in"><div class="nm">${T(name)}</div><div class="sub">${T(note)}</div></div><button class="sw hit ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-label="${T(name)}" data-do="${what}" ${off ? 'disabled style="opacity:.35"' : ''}></button></div>`;
    return `${sw('visible', s.visible, 'near.switch', s.visible ? 'near.on' : 'near.off')}<p class="q">${T('near.explain', { minutes: D.nearby.minutes })}</p>${sw('exact', s.exact && s.visible, 'near.exactTitle', 'near.exactNote', !s.visible)}${comeSwitch()}<p class="q">${T('near.hiddenNote')}</p>`;
  },
  /* ---------- party ---------- */
  party() {
    const P = D.party, inv = invites('p');
    if (!F.party) return `${inv}${none('party.none', { n: P.most })}<form data-form="party"><label for="sxParty">${T('party.name')}</label><div class="line"><input id="sxParty" maxlength="${P.nameLetters}" value="${esc(form?.party ?? (form = { ...form, party: pick(P.names) }).party)}" autocomplete="off"></div><button class="btn go wide" type="submit">${T('party.start')}</button></form>`;
    const xp = Math.round((PT.perks().xp || 0) * 100), ask = FR.friends().filter((u) => !F.party.ids.includes(u)).sort((a, b) => isOnline(b) - isOnline(a));
    return `${inv}<div class="hero"><div class="in"><div class="big">${esc(F.party.name)}</div><div class="q">${xp ? T('party.bonus', { xp }) : T('party.bonusNone', { xp: Math.round((P.bonusPerMember.xp || 0) * 100) })}</div></div>${PT.isLead() ? `<button class="sq" data-do="partyName" aria-label="${T('party.rename')}">${icon('gear')}</button>` : ''}</div>
      ${btn('chat:p:' + F.partyId, icon('chats') + T('person.chat') + dot(CH.unread('p', F.partyId)), 'go wide')}
      ${PT.members().map((m) => { const me = m.uid === F.UID; if (isBlocked(m.uid)) m = { ...m, s: null, title: '' }; const s = me ? { h: num(H().me().hp, 100), l: H().me().level, f: H().me().floor, w: H().me().weapon } : m.s, h = num(s?.h); return `<button class="row" data-do="member:${esc(m.uid)}">${av(m.uid, 54)}<span class="in"><span class="nm">${esc(nameOf(m.uid))}${m.lead ? `<span class="tag loud">${T('party.lead')}</span>` : ''}</span>${m.title ? `<span class="sub" style="color:var(--ink-pink);display:block">${esc(m.title)}</span>` : ''}${s ? `${bar(h / 100, `hp ${h < 30 ? 'low' : h < 60 ? 'mid' : ''}`)}<span class="sub">${T('person.level', { n: num(s.l, 1) })} · ${T('person.floor', { n: num(s.f) })}${s.w ? ' · ' + esc(clean(s.w, 40)) : ''}</span>` : `<span class="sub">${T('party.noStatus')}</span>`}</span></button>`; }).join('')}
      ${F.party.ids.length < P.most ? `<h3>${T('party.invite')} <small>${F.party.ids.length}/${P.most}</small></h3>${ask.length ? ask.map((u) => person(u, btn('invite:p:' + u, T('party.ask'), 'sm'))).join('') : `<p class="q">${T('party.inviteNone')}</p>`}` : ''}
      <h3>${T('come.head')}</h3>${comeSwitch()}<p class="q">${T('come.how')}</p><p class="q" style="margin-top:16px">${T('party.cuts')}</p>${btn('partyLeave', T('party.leaveButton'), 'bad wide')}`;
  },
  /* ---------- guild ---------- */
  guild() {
    if (!G.on) return ''; const inv = invites('g'), c = G.charter;
    if (!F.guild) return `${inv}${none('guild.none')}${btn('go:found', icon('guild') + T('guild.found'), 'go wide')}<p class="q" style="margin-top:8px">${T('guild.foundNote', { gold: c.gold, level: c.level })}</p>
      <h3>${T('guild.find')}</h3><form class="line" data-form="gfind"><input id="sxGFind" maxlength="20" placeholder="${T('guild.findHint')}" value="${esc(gfind.q)}" autocomplete="off" aria-label="${T('guild.find')}"><button class="btn" type="submit">${T('people.search')}</button></form>
      ${gfind.r ? gfind.r.map((g) => `<div class="row">${crest(g.crest, 42)}<div class="in"><div class="nm">${esc(clean(g.name, 20))}</div><div class="sub">${g.ids.length}/${GD.memberMost(g)} · ${esc(GD.levelOf(g.xp).title)}</div></div>${H().store().asked?.[g.id] ? `<span class="tag">${T('guild.askedAlready')}</span>` : btn('askGuild:' + g.id, T('guild.ask'), 'sm')}</div>`).join('') || `<p class="q">${T('guild.nobody')}</p>` : ''}`;
    const g = F.guild, lv = GD.levelOf(g.xp), k = GD.contract(), done = Math.min(k.n, GD.contractDone()), asks = GD.can('invite') ? Object.keys(F.asks).filter((u) => !g.ids.includes(u) && !isBlocked(u)) : [];
    return `${inv}<div class="hero">${crest(g.crest, 84)}<div class="in"><div class="big">${esc(clean(g.name, 20))}</div><div class="q">${esc(lv.title)}</div>${g.motto ? `<div style="margin-top:4px">“${esc(clean(g.motto, 80))}”</div>` : ''}</div></div>
      ${bar(lv.frac)}<p class="q">${T('guild.renown', { n: short(num(g.xp)) })}${lv.next ? ' · ' + TH('guild.renownNext', { n: short(lv.next - g.xp), title: G.levels[lv.n].title }) : ''} · ${T('guild.week', { n: short(GD.weekPoints()) })}</p>
      <div class="btns">${btn('chat:g:' + F.guildId, icon('chats') + T('guild.chat') + dot(CH.unread('g', F.guildId)), 'go')}${btn('go:chest', icon('chest') + T('guild.chest'))}${btn('go:members', icon('people') + `${T('guild.members')} ${g.ids.length}/${GD.memberMost()}`)}${btn('go:hall', icon('guild') + T('guild.hall'))}</div>
      ${asks.length ? `<h3>${T('guild.asks')}</h3>${asks.map((u) => person(u, btn('letIn:' + u, T('guild.letIn'), 'go sm') + btn('turnAway:' + u, T('guild.no'), 'sm'))).join('')}` : ''}
      <h3>${T('guild.contract')} <small>${T('guild.contractLeft', { time: left(weekEnds()) })}</small></h3><div class="nm">${esc(k.text.replace('{n}', k.n))}</div>${bar(done / k.n)}<p class="q">${done}/${k.n} · ${T(GD.contractMine() ? 'guild.contractMine' : 'guild.contractNone')}</p>${GD.contractClaim() ? btn('contract', T('guild.claim'), 'go wide') : ''}
      <div class="btns">${GD.rank() === 3 ? btn('go:gset', icon('gear') + T('guild.settings')) : ''}${btn('guildLeave', T(g.ids.length === 1 ? 'guild.closeButton' : 'guild.leaveButton'), 'bad')}</div>`;
  },
  found() { form = form?.name !== undefined ? form : { ...form, name: '', motto: '', crest: { i: G.crests.icons[0], a: G.crests.colours[0], b: G.crests.colours[9] } }; return `<form data-form="found">${face()}<p class="q" style="margin-top:12px">${T('guild.foundNote', { gold: G.charter.gold, level: G.charter.level })}</p><button class="btn go wide" type="submit">${T('guild.found')}</button></form>`; },
  gset() {
    if (GD.rank() < 3) return ''; const perm = (k, w) => `<label>${T(w)}</label><div class="seg">${[1, 2, 3].map((r) => `<button type="button" class="${F.guild.perm[k] === r ? 'sel' : ''}" data-do="perm:${k}:${r}">${esc(G.ranks[r])}</button>`).join('')}</div>`;
    if (form?.edit !== F.guildId) form = { edit: F.guildId, name: F.guild.name, motto: F.guild.motto, crest: { ...F.guild.crest } };
    return `<form data-form="gset">${face()}<button class="btn go wide" type="submit" style="margin-top:14px">${T('save')}</button></form>${perm('invite', 'guild.canInvite')}${perm('take', 'guild.canTake')}${perm('spend', 'guild.canSpend')}`;
  },
  members() {
    const g = F.guild; if (!g) return ''; return [...g.ids].sort((a, b) => GD.rank(b) - GD.rank(a) || GD.memberWeek(b) - GD.memberWeek(a)).map((u) => `<button class="row" data-do="gmember:${esc(u)}">${av(u, 50)}<span class="in"><span class="nm">${esc(nameOf(u))}<span class="tag ${GD.rank(u) > 1 ? 'loud' : ''}">${esc(G.ranks[GD.rank(u)] || '')}</span></span>${g.t?.[u] ? `<span class="sub" style="color:var(--ink-pink);display:block">${esc(clean(g.t[u], 24))}</span>` : ''}<span class="sub">${T('guild.memberLine', { week: GD.memberWeek(u), gold: short(GD.given(u)) })}</span></span></button>`).join('');
  },
  hall() {
    const g = F.guild; if (!g) return ''; return `<div class="hero">${icon('coins', 58)}<div class="in"><div class="q">${T('guild.vault')}</div><div class="big">${short(num(g.gold))}</div></div></div>
      <form class="line" data-form="give"><input id="sxGive" inputmode="numeric" pattern="[0-9]*" maxlength="6" placeholder="${T('trade.goldHint')}" aria-label="${T('guild.give')}"><button class="btn go" type="submit">${T('guild.give')}</button></form><p class="q">${T('guild.giveNote')}</p><h3>${T('guild.upgrades')}</h3>
      ${G.upgrades.map((u) => { const n = GD.upLevel(u.id), full = n >= u.most, cost = GD.price(u); return `<div class="row">${icon(u.icon, 34)}<div class="in"><div class="nm">${esc(u.name)} <span class="tag ${n ? 'loud' : ''}">${n}/${u.most}</span></div><div class="sub">${esc(u.text.replace('{members}', G.members.perLevel).replace('{chest}', G.chest.perLevel))}</div></div>${full ? '' : btn('buy:' + u.id, icon('coins', 17) + cost, g.gold >= cost && GD.can('spend') ? 'go sm' : 'sm', g.gold < cost || !GD.can('spend'))}</div>`; }).join('')}`;
  },
  chest() {
    if (!F.guild) return ''; GD.watchChest(true); const most = GD.slots(), used = Object.keys(F.chestDocs).length, room = !G.needsSafeRoom.chest || H().inSafeRoom();
    return `<p class="q">${T('chest.slots', { n: used, most })}${used ? '' : '. ' + T('chest.empty')}</p>${room ? '' : `<p class="q">${T('chest.room')}</p>`}
      <div class="grid">${Array.from({ length: most }, (_, i) => { const c = F.chestDocs[i]; let x = null; try { x = c && H().showItem(JSON.parse(c.it)); } catch (e) { } return c ? `<button class="slot full" style="${tint(x?.tier)}" data-do="chestSlot:${i}">${x?.icon || ''}<span>${esc(x?.name || '?')}</span></button>` : '<span class="slot"></span>'; }).join('')}</div>
      ${btn('chestPut', T('chest.put'), 'go wide', !room || used >= most)}`;
  },
  /* ---------- chats ---------- */
  chats() {
    const l = CH.list(); if (!l.length) return `<div class="none">${T('chat.none')}</div>`;
    return l.map((c) => `<button class="row" data-do="chat:${c.k}:${esc(c.id)}">${c.k === 'f' ? av(c.id) : c.k === 'g' ? crest(F.guild.crest, 42) : `<span style="width:46px;display:grid;place-items:center;color:var(--loud)">${icon('party', 36)}</span>`}<span class="in"><span class="nm">${esc(clean(CH.titleOf(c.k, c.id), 24))}${c.k === 'f' ? '' : `<span class="tag">${T(c.k === 'p' ? 'chat.party' : 'chat.guild')}</span>`}</span><span class="sub one" style="display:block">${c.m ? (isBlocked(c.m.by) ? '' : `${c.k !== 'f' || c.m.by === F.UID ? esc(nameOf(c.m.by)) + ': ' : ''}${esc(c.m.t)}`) : T('chat.start')}</span></span><span class="side">${c.m ? `<span class="sub">${ago(c.m.at)}</span>` : ''}${dot(c.un)}</span></button>`).join('');
  },
  chat() {
    const c = F.chat; if (!c) return ''; let day = '', by = '', at = 0;
    return `<div class="chat">${c.more ? btn('older', T('chat.older'), 'sm') : ''}${c.bad ? `<p class="q">${T('chat.bad')}</p>` : ''}${CH.lines().map((m) => {
      const d = new Date(m.at), dd = d.toDateString(), when = dd !== day || m.at - at > 36e5 ? `<div class="when">${dd === new Date().toDateString() ? '' : esc(d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })) + ' · '}${esc(d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }))}</div>` : ''; day = dd; at = m.at;
      if (m.k === 'e') { by = ''; return `${when}<div class="ev">${CH.eventText(m)}</div>`; }
      const my = m.by === F.UID, who = c.k !== 'f' && !my && (by !== m.by || when) ? `<div class="who">${esc(nameOf(m.by))}</div>` : ''; by = m.by;
      return `${when}${who}<div class="msg ${my ? 'my' : ''} ${m.wait ? 'wait' : ''} ${m.k === 's' ? 'st' : ''}">${m.k === 's' ? sticker(STICKERS.find((s) => s.id === m.t)) || esc(m.t) : esc(m.t)}</div>`;
    }).join('') || (c.loading ? '' : `<div class="none">${T('chat.none')}</div>`)}</div>`;
  },
  /* ---------- trades ---------- */
  trade() {
    const w = TR.waiting(), o = TR.others(), log = H().store().tradeLog || [], fr = FR.friends();
    return `${btn('go:pickFriend', icon('trade') + T('trade.start'), 'go wide', !fr.length)}<p class="q" style="margin-top:8px">${T('trade.note')}</p>
      ${w.length ? `<h3>${T('trade.for')}</h3>` : ''}${w.map((t) => `<div class="row" style="display:block"><div class="nm">${TH(t.st === 'open' ? 'trade.offers' : 'trade.answers', { name: nameOf(t.who) })}</div>${t.st === 'open' ? goods(t.ai, t.ga) : `<label>${T('trade.your')}</label>${goods(t.ai, t.ga)}<label>${T('trade.their')}</label>${goods(t.bi, t.gb)}`}<div class="btns">${t.st === 'open' ? btn('answer:' + t.id, T('trade.answer'), 'go') : btn('yes:' + t.id, T('trade.yes'), 'go')}${btn('callOff:' + t.id, T('trade.decline'))}</div></div>`).join('')}
      ${o.length ? `<h3>${T('trade.wait')}</h3>` : ''}${o.map((t) => `<div class="row" style="display:block"><div class="nm">${TH(t.st === 'open' ? 'trade.waitOpen' : 'trade.waitBack', { name: nameOf(t.who) })}</div><label>${T('trade.your')}</label>${t.mine ? goods(t.ai, t.ga) : goods(t.bi, t.gb)}${t.st === 'back' ? `<label>${T('trade.their')}</label>${goods(t.ai, t.ga)}` : ''}${btn('callOff:' + t.id, T('trade.stop'), 'sm')}</div>`).join('')}
      ${!w.length && !o.length ? `<p class="q" style="margin-top:22px">${T('trade.none')}</p>` : ''}
      ${log.length ? `<h3>${T('trade.history')}</h3>${log.slice(0, 15).map((l) => `<div class="row"><div class="in"><div class="nm">${esc(l.who)}</div><div class="sub">${esc([...l.gave, l.gg ? T('trade.goldLine', { n: l.gg }) : ''].filter(Boolean).join(', ') || T('trade.nothing'))} → ${esc([...l.got, l.gr ? T('trade.goldLine', { n: l.gr }) : ''].filter(Boolean).join(', ') || T('trade.nothing'))}</div></div><span class="sub">${ago(l.at)}</span></div>`).join('')}` : ''}`;
  },
  pickFriend: () => FR.friends().sort((a, b) => isOnline(b) - isOnline(a)).map((u) => `<button class="row" data-do="trade:${esc(u)}">${av(u)}<span class="in"><span class="nm">${esc(nameOf(u))}</span><span class="sub">${TR.fee(u) ? T('trade.fee', { n: TR.fee(u) }) : T('trade.noFee')}</span></span>›</button>`).join(''),
  compose() {
    const d = draft; if (!d) return ''; const t = d.id && F.trades[d.id], bag = H().bag();
    if (d.id && t?.st !== 'open') return `<p class="q">${T('trade.none')}</p>`;
    return `${t ? `<h3>${T('trade.their')}</h3>${goods(t.ai, t.ga)}` : ''}<h3>${T('trade.your')} <small>${T('trade.pick', { n: D.trade.mostItems })}</small></h3>
      ${bag.length ? `<div class="grid">${bag.map((b) => `<button class="slot full ${d.ids.includes(b.iid) ? 'sel' : ''}" style="${tint(b.tier)}" data-do="lift:${esc(b.iid)}" aria-pressed="${d.ids.includes(b.iid)}">${b.icon || ''}<span>${esc(b.name)}</span><small>${esc(b.sub || '')}</small></button>`).join('')}</div>` : `<p class="q">${T('trade.nothingToGive')}</p>`}
      <label for="sxGold">${T('trade.goldHint')} (${short(num(H().me().gold))})</label><input id="sxGold" inputmode="numeric" pattern="[0-9]*" maxlength="6" value="${esc(d.gold || '')}" placeholder="0"><p class="q" style="margin-top:10px">${TR.fee(d.u) ? T('trade.fee', { n: TR.fee(d.u) }) : T('trade.noFee')}</p>${btn('sendTrade', T(d.id ? 'trade.sendAnswer' : 'trade.send'), 'go wide')}`;
  },
  /* ---------- boards ---------- */
  top() {
    const w = board.what, z = H().store().prizes?.show;
    return `${z ? `<div class="note">${T('top.prize', { rank: z.rank })}<br>${btn('prize', T('top.claim'), 'go')}</div>` : ''}<div class="seg">${['week', 'friends', 'guilds', 'floor'].map((k) => `<button class="${w === k ? 'sel' : ''}" data-do="board:${k}">${T('top.' + k)}</button>`).join('')}</div>
      <p class="q">${T('top.mine', { n: short(BD.weekScore()) })} · ${T('top.ends', { time: left(weekEnds()) })}</p>
      ${board.err ? `<p class="q">${T('err.now')}</p>` : board.rows ? board.rows.map((r, i) => (w === 'guilds'
        ? `<div class="row ${r.id === F.guildId ? 'me' : ''}"><span class="rank r${i + 1}">${i + 1}</span>${crest(r.crest, 42)}<div class="in"><div class="nm">${esc(clean(r.name, 20))}</div><div class="sub">${esc(GD.levelOf(r.xp).title)}</div></div><span class="val">${short(r.v)}</span></div>`
        : `<button class="row ${r.id === F.UID ? 'me' : ''}" ${r.id === F.UID ? '' : `data-do="person:${esc(r.id)}"`}><span class="rank r${i + 1}">${i + 1}</span><span class="av">${H().avatar(r.look || null, 44, r.id)}</span><span class="in"><span class="nm">${esc(clean(r.n, 14))}</span><span class="sub">${w === 'floor' ? T('person.level', { n: num(r.lv, 1) }) : T('top.floorLine', { n: num(r.fl), lv: num(r.lv, 1) })}</span></span><span class="val">${w === 'floor' ? num(r.fl) : short(num(r.v))}</span></button>`)).join('') || `<p class="q">${T('top.none')}</p>` : ''}<p class="q" style="margin-top:16px">${T('top.how')}</p>`;
  },
};
/* the switch "Let my party come to me": on the party screen and under Being seen */
const comeSwitch = () => `<div class="row"><div class="in"><div class="nm">${T('come.switch')}</div><div class="sub">${T(MT.on() ? 'come.on' : 'come.off')}</div></div><button class="sw hit ${MT.on() ? 'on' : ''}" role="switch" aria-checked="${MT.on()}" aria-label="${T('come.switch')}" data-do="come"></button></div><p class="q">${T('come.explain')}</p>`;
const person = (u, side = '') => { const c = card(u), lv = FR.isFriend(u) ? FR.level(u) : null; return `<div class="row"><button style="display:flex;gap:11px;align-items:center;flex:1;min-width:0;text-align:left" data-do="person:${esc(u)}">${av(u)}<span class="in" style="flex:1;min-width:0"><span class="nm">${esc(nameOf(u))}${FR.isFavorite(u) ? `<span style="color:var(--ink-pink)">${icon('star', 15)}</span>` : ''}${NR.isNear(u) ? `<span class="tag green">${T('near.badge')}</span>` : ''}</span><span class="sub one" style="display:block">${c ? `${T('person.level', { n: num(c.level, 1) })} · ${lv ? esc(lv.name) : esc(c.code || '')}` : ''}</span></span></button><span class="side">${side}</span></div>`; };
const invites = (k) => { const l = Object.entries(F.invites).filter(([, v]) => v.k === k); return l.length ? `<h3>${T('invite.title')}</h3>${l.map(([id, v]) => `<div class="row"><div class="in"><div class="nm">${esc(clean(v.n, 24))}</div><div class="sub">${TH('invite.kind' + k, { name: nameOf(v.by) })}</div></div>${btn('join:' + id, T('invite.join'), 'go sm')}${btn('refuse:' + id, T('invite.no'), 'sm')}</div>`).join('')}` : ''; };
const voteFor = (v) => `<h3>${TH('vote.for', { name: nameOf(v.uid) })} <small>${T('vote.left', { time: left(v.end) })}</small></h3>${v.options.map((o, i) => `<div class="row"><div class="in"><div class="nm">${esc(clean(o.n, 40))}${tierTag(clean(o.t, 12))}</div><div class="sub">${esc(clean(o.s, 60))}</div></div>${btn(`vote:${v.uid}:${i}`, T('vote.choose'), 'go sm')}</div>`).join('')}`;
const voteMine = (v) => { const r = VT.result(), n = VT.tally(), any = r && r[0]?.votes; return `<h3>${T(r ? 'vote.won' : 'vote.mine')} <small>${r ? '' : T('vote.left', { time: left(v.end) })}</small></h3>${r && r.length > 1 ? `<p class="q">${T(any ? 'vote.tie' : 'vote.noVotes')}</p>` : ''}${(r || v.options.map((o, i) => ({ ...o, i, votes: n[i] || 0 }))).map((o) => `<div class="row"><div class="in"><div class="nm">${esc(o.name)}${tierTag(o.tier)}</div><div class="sub">${T('vote.votes', { n: o.votes })}</div></div>${r ? btn('votePrize:' + o.i, T('vote.pick'), 'go sm') : ''}</div>`).join('')}`; };
const face = () => { const C = G.crests, c = form.crest; return `<div class="hero">${crest(c, 92)}<div class="in"><label for="sxName" style="margin-top:0">${T('guild.nameLabel')}</label><input id="sxName" maxlength="${G.nameLetters[1]}" value="${esc(form.name)}" autocomplete="off"><label for="sxMotto">${T('guild.mottoLabel')}</label><input id="sxMotto" maxlength="${G.mottoLetters}" value="${esc(form.motto)}" autocomplete="off"></div></div><label>${T('guild.crest')}</label><div class="crests">${C.icons.map((i) => `<button type="button" class="${c.i === i ? 'sel' : ''}" data-do="crest:i:${i}" aria-label="${i}">${crest({ ...c, i }, 40)}</button>`).join('')}</div>${['a', 'b'].map((k) => `<div class="cols" style="margin-top:12px">${C.colours.map((x) => `<button type="button" class="${c[k] === x ? 'sel' : ''}" style="background:${x}" data-do="crest:${k}:${x}" aria-label="${x}"></button>`).join('')}</div>`).join('')}`; };
const TITLES = { person: () => '', where: () => T('near.title'), found: () => T('guild.found'), gset: () => T('guild.settings'), members: () => T('guild.members'), hall: () => T('guild.hall'), chest: () => T('guild.chest'), chat: () => CH.titleOf(F.chat?.k, F.chat?.id), pickFriend: () => T('trade.with'), compose: () => nameOf(draft?.u) };

/* ---------- drawing: typed text, focus and scroll survive a redraw ---------- */
function draw(fresh = false) {
  badge(); if (!isOpen()) return; const { tab, view } = F.ui, old = $('.body', root), scroll = fresh ? 0 : old?.scrollTop || 0, bottom = old ? old.scrollHeight - old.scrollTop - old.clientHeight < 90 : true;
  const kept = fresh ? [] : [...root.querySelectorAll('input')].map((i) => [i.id, i.value]), act = document.activeElement, fid = !fresh && act?.tagName === 'INPUT' && root.contains(act) ? act.id : '', sel = fid ? [act.selectionStart, act.selectionEnd] : null;
  if (view === 'chat' && !F.chat) return back();
  const n = counts(), inChat = view === 'chat'; let html = '';
  if (!F.on) html = none('needsAccount'); else try { html = SCREENS[view || tab](); } catch (e) { console.error('[social] screen', view || tab, e); html = `<p class="q">${T('err.now')}</p>`; }
  const top = `<div class="top">${view ? `<button class="sq" data-do="back" aria-label="${T('back')}">‹</button>` : ''}<h2 class="${view ? 'small' : ''}">${esc(clean(view ? TITLES[view]() : T('tab.' + tab), 30))}</h2><button class="sq" data-do="close" aria-label="${T('close')}">✕</button></div>`, tabs = `<div class="tabs" role="tablist">${TABS.filter((t) => t !== 'guild' || G.on).map((t) => `<button class="tab ${t === tab ? 'sel' : ''}" role="tab" aria-selected="${t === tab}" data-do="tab:${t}">${icon(t, 23)}<span>${T('tab.' + t)}</span>${dot(n[t])}</button>`).join('')}</div>`;
  if (!fresh && inChat && $('.foot', root)) { const b = $('.body', root), was = b.scrollHeight; b.innerHTML = html; if (F.chat.fresh && bottom) b.scrollTop = b.scrollHeight; else if (F.chat.grew) { b.scrollTop = b.scrollHeight - was; F.chat.grew = false; } else b.scrollTop = scroll; tray(); return; }
  root.innerHTML = `${top}<div class="body">${html}</div>${inChat ? `<div class="foot"><div id="sxTray"></div><form class="line" data-form="chat"><button type="button" class="sq" data-do="tray:s" aria-label="Stickers">${icon('star')}</button><button type="button" class="sq" data-do="tray:e" aria-label="Emoji">☺</button><input id="sxMsg" maxlength="${D.chat.maxLetters}" placeholder="${T('chat.hint')}" autocomplete="off" enterkeyhint="send" aria-label="${T('chat.hint')}"><button class="btn go" type="submit">${T('chat.send')}</button></form></div>` : tabs}`;
  for (const [id, v] of kept) { const i = id && document.getElementById(id); if (i) i.value = v; } if (fid) { const i = document.getElementById(fid); if (i) { i.focus(); try { i.setSelectionRange(...sel); } catch (e) { } } }
  const b = $('.body', root); b.scrollTop = inChat ? b.scrollHeight : scroll; if (inChat) tray();
}
function tray() { const el = document.getElementById('sxTray'), k = F.chat?.tray; if (!el || el.dataset.k === String(k)) return; el.dataset.k = String(k); el.innerHTML = !k ? '' : k === 's' ? `<div class="tray">${CH.stickers().map((s) => `<button data-do="sticker:${esc(s.id)}">${sticker(s, 80)}</button>`).join('')}</div>` : `<div class="tray em">${D.chat.emotes.map((e) => `<button data-do="emote:${e}">${e}</button>`).join('')}</div>`; }
async function loadBoard() { const w = board.what; board.rows = null; board.err = 0; draw(); try { const r = await BD.load(w); if (board.what === w) board.rows = r; } catch (e) { console.warn('[social] board', e?.code || e); if (board.what === w) board.err = 1; } draw(); }
const readFace = () => { form.name = $('#sxName')?.value ?? form.name; form.motto = $('#sxMotto')?.value ?? form.motto; };
/* a list of choices about one member */
const menu = (title, items) => ask({ title, buttons: [...items.filter(Boolean), { label: T('cancel'), value: null }] });
const word = (title, value, hint, most, chips) => ask({ title, field: { value, hint, most }, chips, buttons: [{ label: T('save'), value: 'ok', cls: 'good' }, { label: T('cancel'), value: null }] });

/* ---------- what every button does ---------- */
const DO = {
  close, back, tab: (t) => { CH.close(); GD.watchChest(false); trail = []; F.ui = { tab: t, view: null, arg: null }; draw(true); if (t === 'top') loadBoard(); if (t === 'people') loadCards(FR.friends()); },
  go: (v) => { if (v === 'gset') form = null; go(v); }, person: (u) => { if (u === F.UID) return; loadCards([u], true); go('person', u); },
  bump: FR.shareBump, add: FR.request, accept: FR.accept, drop: FR.drop, unblock: FR.unblock, gift: FR.sendGift, fav: FR.toggleFavorite,
  unfriend: async (u) => { if (await FR.remove(u)) back(); }, block: async (u) => { if (await FR.block(u)) back(); },
  open: async (u) => { const got = await FR.openGift(u); if (got) ask({ title: T('gift.title'), text: `${T('gift.from', { name: nameOf(u) })}\n${got.join('\n')}`, buttons: [{ label: T('done'), value: 1, cls: 'good' }] }); },
  visible: NR.toggle, exact: NR.toggleExact, come: MT.toggle,
  chat: (k, id) => { if (CH.open(k, id)) go('chat'); }, older: async () => { await CH.older(); if (F.chat) { F.chat.grew = true; draw(); } }, tray: (k) => { F.chat.tray = F.chat.tray === k ? null : k; tray(); },
  sticker: (id) => { CH.send('s', id); F.chat.tray = null; tray(); }, emote: (e) => { const i = $('#sxMsg'); i.value += e; },
  invite: PT.invite, join: (id) => (F.invites[id]?.k === 'p' ? PT.join(id) : GD.join(id)), refuse: PT.refuse, partyLeave: () => PT.leave(),
  partyName: async () => { const r = await word(T('party.rename'), F.party.name, '', D.party.nameLetters, D.party.names); if (r) PT.rename(r.text); },
  member: async (u) => {
    if (!PT.isLead()) return DO.person(u); const me = u === F.UID, n = nameOf(u);
    const r = await menu(n, [{ label: T('party.titleSet'), value: 't', cls: 'good' }, !me && { label: T('more'), value: 'p' }, !me && { label: T('party.makeLead'), value: 'l' }, !me && { label: T('party.kickButton'), value: 'k', cls: 'bad' }]);
    if (r === 't') { const w = await word(T('party.titleSet'), F.party.t?.[u] || '', T('party.titleHint'), D.party.titleLetters, D.party.titles); if (w) PT.title(u, w.text); } else if (r === 'p') DO.person(u); else if (r === 'l') PT.lead(u); else if (r === 'k') PT.remove(u);
  },
  gmember: async (u) => {
    const my = GD.rank(), his = GD.rank(u), me = u === F.UID; if (my < 2 || (me && my < 3)) return DO.person(u);
    const r = await menu(nameOf(u), [!me && { label: T('more'), value: 'p', cls: 'good' }, my === 3 && { label: T('guild.title'), value: 't' }, my === 3 && his === 1 && { label: T('guild.promote', { rank: G.ranks[2] }), value: 'up' }, my === 3 && his === 2 && { label: T('guild.demote', { rank: G.ranks[1] }), value: 'down' }, my === 3 && !me && { label: T('guild.handButton', { rank: G.ranks[3] }), value: 'm' }, GD.canRemove(u) && { label: T('guild.kickButton'), value: 'k', cls: 'bad' }]);
    if (r === 'p') DO.person(u); else if (r === 't') { const w = await word(T('guild.title'), F.guild.t?.[u] || '', '', 24, D.party.titles); if (w) GD.title(u, w.text); } else if (r === 'up') GD.setRank(u, 2); else if (r === 'down') GD.setRank(u, 1); else if (r === 'm') GD.handOver(u); else if (r === 'k') GD.remove(u);
  },
  askGuild: (id) => GD.askToJoin(id, clean(gfind.r?.find((g) => g.id === id)?.name, 20)), letIn: GD.letIn, turnAway: GD.turnAway, guildLeave: GD.leave, buy: GD.buy, perm: (k, r) => GD.edit({ perm: { [k]: +r } }),
  contract: () => { const got = GD.claimContract(); if (got) H().toast?.(got); }, crest: (k, v) => { readFace(); form.crest[k] = v; draw(); },
  chestSlot: async (i) => { const c = F.chestDocs[i]; if (!c) return; let x = null; try { x = H().showItem(JSON.parse(c.it)); } catch (e) { } const may = (c.by === F.UID || GD.can('take')) && (!G.needsSafeRoom.chest || H().inSafeRoom()); if (await ask({ title: x?.name || '?', text: `${x?.sub || ''}\n${T('chest.by', { name: nameOf(c.by) })}`, buttons: [may && { label: T('chest.take'), value: 1, cls: 'good' }, { label: T('back'), value: null }].filter(Boolean) })) GD.takeOut(i); },
  chestPut: async () => { const bag = H().bag(); if (!bag.length) return toast('trade.nothingToGive'); const r = await ask({ title: T('chest.put'), buttons: [...bag.slice(0, 40).map((b) => ({ label: b.name, value: b.iid })), { label: T('cancel'), value: null }], scroll: true }); if (r) GD.putIn(r); },
  trade: (u) => { draft = { u, ids: [], gold: '' }; go('compose'); }, answer: (id) => { draft = { id, u: F.trades[id].from, ids: [], gold: '' }; go('compose'); },
  lift: (iid) => { const d = draft; if (d.ids.includes(iid)) d.ids = d.ids.filter((x) => x !== iid); else if (d.ids.length < D.trade.mostItems) d.ids.push(iid); draw(); },
  sendTrade: async () => { const d = draft; if (await (d.id ? TR.answer(d.id, d.ids, d.gold) : TR.offer(d.u, d.ids, d.gold))) { draft = null; DO.tab('trade'); } }, yes: TR.yes, callOff: TR.callOff,
  board: (k) => { board.what = k; loadBoard(); }, prize: () => { const got = BD.claimPrize(); if (got) H().toast?.(got); }, vote: (u, i) => VT.cast(u, +i), votePrize: (i) => { const got = VT.take(+i); if (got) H().toast?.(got); },
};
const run = async (name, args) => { try { await DO[name]?.(...args); } catch (e) { console.error('[social]', name, e); toast('err.now'); } };
function clicked(e) { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; e.preventDefault(); const [name, ...args] = b.dataset.do.split(':'); run(name, args); }
const FORMS = {
  find: async () => { find.q = $('#sxFind').value; find.r = await FR.search(find.q); draw(); }, gfind: async () => { gfind.q = $('#sxGFind').value; gfind.r = await GD.search(gfind.q); draw(); },
  party: async () => { if (await PT.create($('#sxParty').value)) form = null; }, chat: async () => { const i = $('#sxMsg'), v = i.value; if (!v.trim()) return; i.value = ''; if (!await CH.send('t', v) && document.getElementById('sxMsg')) $('#sxMsg').value = v; },
  found: async () => { readFace(); if (await GD.found(form)) { form = null; back(); } }, gset: async () => { readFace(); if (await GD.edit({ name: form.name, motto: form.motto, crest: form.crest })) { form = null; back(); } },
  give: async () => { const i = $('#sxGive'), v = i.value; i.value = ''; await GD.give(v); },
};
function submitted(e) { e.preventDefault(); const f = FORMS[e.target.dataset.form]; if (f) f().catch((x) => { console.error('[social] form', x); toast('err.now'); }); }

/* ---------- the dialog: { title, text, buttons: [{label, value, cls}], field, chips } ---------- */
function dialog(o) {
  return new Promise((res) => {
    document.getElementById('sxAsk')?.remove(); const el = document.createElement('div'); el.id = 'sxAsk'; el.setAttribute('role', 'alertdialog');
    el.innerHTML = `<div class="box"><h4>${esc(o.title || '')}</h4>${o.text ? esc(o.text).trim().split('\n').join('<br>') : ''}${o.field ? `<input id="sxWord" maxlength="${o.field.most}" value="${esc(o.field.value)}" placeholder="${esc(o.field.hint)}" autocomplete="off">` : ''}${o.chips ? `<div class="chips">${o.chips.map((c, i) => `<button data-c="${i}">${esc(c)}</button>`).join('')}</div>` : ''}<div class="bs" ${o.scroll ? 'style="max-height:55vh;overflow-y:auto;padding:2px"' : ''}>${o.buttons.map((b, i) => `<button class="${b.cls || ''}" data-i="${i}">${esc(b.label)}</button>`).join('')}</div></div>`;
    const end = (v) => { el.remove(); res(v); };
    el.onclick = (e) => { if (e.target === el) return end(null); const c = e.target.closest('[data-c]'); if (c) { $('#sxWord', el).value = o.chips[+c.dataset.c]; return; } const b = e.target.closest('[data-i]'); if (!b) return; const x = o.buttons[+b.dataset.i]; end(o.field && x.value ? { text: $('#sxWord', el).value } : x.value); };
    document.body.appendChild(el); $(o.field ? '#sxWord' : 'button', el)?.focus();
  });
}
