import { initializeTestEnvironment, assertSucceeds as ok, assertFails as no } from '@firebase/rules-unit-testing';
import * as F from 'firebase/firestore';
import fs from 'fs';
const RULES = process.env.RULES || 'firebase/firestore.short.rules';
const env = await initializeTestEnvironment({ projectId: 'demo-rulestest', firestore: { host: '127.0.0.1', port: 8085, rules: fs.readFileSync(RULES, 'utf8') } });
await env.clearFirestore();
const { doc, setDoc, updateDoc, deleteDoc, getDoc, getDocs, writeBatch, serverTimestamp: now, arrayUnion, arrayRemove, deleteField: del, increment: inc, Timestamp, query, collection, where, limit, orderBy, runTransaction } = F;
F.setLogLevel('silent');
const db = (u) => env.authenticatedContext(u).firestore();
const D = Object.fromEntries(['ann', 'bob', 'cat', 'dan', 'eve'].map((u) => [u, db(u)]));
let n = 0, bad = 0;
const t = async (name, p, want = ok) => { n++; try { await want(typeof p === 'function' ? p() : p); } catch (e) { bad++; console.log('FAILED:', name, '|', String(e.message).slice(0, 260).replace(/\n/g, ' ')); } };
const x = (name, p) => t(name, p, no);
const seed = (fn) => env.withSecurityRulesDisabled((c) => fn(c.firestore()));
const block = () => Math.floor(Date.now() / 600000), DAYMS = 864e5, day = () => Math.floor((Date.now() - 5 * 36e5) / DAYMS), week = () => Math.floor((day() + 3) / 7);
const card = (name, o = {}) => ({ name, nl: name.toLowerCase(), code: 'ABC123', level: 3, floor: 1, views: 10, look: { hat: 1 }, fav: [], gid: '', gn: '', cls: '', vote: 0, seen: block(), v: 1, ...o });
const ts = (ms) => Timestamp.fromMillis(Date.now() + ms);
const pair = (a, b) => [a, b].sort().join('_');
const friends = (d, a, b, o = {}) => setDoc(doc(d, 'friends', pair(a, b)), { users: [a, b].sort(), by: a, st: 'friends', at: ts(-1e6), since: ts(-1e6), pts: 0, ...o });
const G0 = (lead, o = {}) => ({ name: 'Bin Lids', nl: 'bin lids', motto: '', crest: { i: 'rat', a: '#ffffff', b: '#000000' }, lead, ids: [lead], r: {}, t: {}, c: {}, gold: 0, xp: 0, ws: 0, gw: 0, gp: 0, up: {}, perm: { invite: 1, take: 1, spend: 2 }, at: now(), ...o });
const setups = {
  async seen() {
    const U = ['s1', 's2', 's3', 's4'], [a, b, c, e] = U.map(db), spot = (o = {}) => ({ c: '9v6kpvx', x: ts(17e4), n: 'Ann', lv: 3, look: { id: 'hoodie' }, ...o }), out = env.unauthenticatedContext().firestore();
    await seed(async (d) => { for (const u of U) await setDoc(doc(d, 'players', u), card(u)); await friends(d, 's1', 's2'); await setDoc(doc(d, 'here/s4'), { ...spot(), x: ts(-1e4) }); await setDoc(doc(d, 'spots/s4'), { c: '9v6kpvx12', x: ts(-1e4) }); await friends(d, 's1', 's4'); });
    await t('hidden card', setDoc(doc(a, 'players/s1'), card('s1', { seen: 0 }))); await x('old card', setDoc(doc(a, 'players/s1'), card('s1', { seen: 5 })));
    await t('be seen', setDoc(doc(a, 'here/s1'), spot())); await x('somebody else', setDoc(doc(a, 'here/s2'), spot())); await x('exact in public', setDoc(doc(a, 'here/s1'), spot({ c: '9v6kpvx12' }))); await x('8 letters in public', setDoc(doc(a, 'here/s1'), spot({ c: '9v6kpvx1' }))); await x('lasts an hour', setDoc(doc(a, 'here/s1'), spot({ x: ts(36e5) }))); await x('extra field', setDoc(doc(a, 'here/s1'), spot({ lat: 40.73085 }))); await x('no letters', setDoc(doc(a, 'here/s1'), spot({ c: '40.7,-73' })));
    const near = (d, n = 40) => getDocs(query(collection(d, 'here'), where('c', 'in', ['9v6kpvx', '9v6kpvw']), limit(n))); await t('who is around', near(c)); await x('everybody at once', getDocs(collection(c, 'here'))); await x('41', near(c, 41)); await x('not signed in', near(out));
    await t('exact spot', setDoc(doc(a, 'spots/s1'), { c: '9v6kpvx12', x: ts(17e4) })); await x('exact for an hour', setDoc(doc(a, 'spots/s1'), { c: '9v6kpvx12', x: ts(36e5) })); await x('spot for somebody else', setDoc(doc(a, 'spots/s2'), { c: '9v6kpvx12', x: ts(17e4) }));
    await t('friend sees the spot', getDoc(doc(b, 'spots/s1'))); await x('stranger sees the spot', getDoc(doc(c, 'spots/s1'))); await x('stranger lists spots', getDocs(query(collection(c, 'spots'), limit(5)))); await x('friend lists spots', getDocs(query(collection(b, 'spots'), limit(5)))); await x('a spot that ran out', getDoc(doc(a, 'spots/s4')));
    await x('clear a live square', deleteDoc(doc(c, 'here/s1'))); await t('clear one that ran out', deleteDoc(doc(c, 'here/s4'))); await t('hide', deleteDoc(doc(a, 'here/s1'))); await t('hide the spot', deleteDoc(doc(a, 'spots/s1')));
    // blocking, both ways
    const both = (d, me, u, ids, v) => { const w = writeBatch(d); w.set(doc(d, 'blocks', me), { ids }); w.set(doc(d, 'blockedBy', u), { by: { [me]: v } }, { merge: true }); return w.commit(); };
    await t('block', both(b, 's2', 's1', ['s1'], true)); await x('pretend to be blocked by somebody', setDoc(doc(c, 'blockedBy/s1'), { by: { s2: true } }, { merge: true })); await x('without a block', setDoc(doc(c, 'blockedBy/s1'), { by: { s3: true } }, { merge: true })); await t('second one blocks', both(c, 's3', 's1', ['s1'], true));
    await t('read who hid from me', getDoc(doc(a, 'blockedBy/s1'))); await x('read theirs', getDoc(doc(c, 'blockedBy/s1'))); await x('take it away myself', deleteDoc(doc(a, 'blockedBy/s1'))); await x('take it away but keep the block', updateDoc(doc(b, 'blockedBy/s1'), { 'by.s2': del() }));
    await t('back on', setDoc(doc(b, 'here/s2'), spot())); await x('blocked one looks', getDoc(doc(a, 'here/s2'))); await t('a stranger looks', getDoc(doc(c, 'here/s2'))); await t('unblock', both(b, 's2', 's1', [], del()));
  },
  /* the way to you for your party (js/social/mates.js): ann's friends don't matter here, only who is in the party right now */
  async mates() {
    const [a, b, c, e, f] = ['m1', 'm2', 'm3', 'm4', 'm5'].map(db), out = env.unauthenticatedContext().firestore(), way = (o = {}) => ({ p: 'P1', x: ts(17e4), f: 1, d: '9v6kpvx12', r: 'fish_supper', c: '', w: '', h: '', ...o }), put = (d, u, o) => setDoc(doc(d, 'mates', u), way(o)), look = (d, u) => getDoc(doc(d, 'mates', u));
    const party = (ids, o = {}) => seed((d) => setDoc(doc(d, 'parties/P1'), { name: 'P', lead: 'm1', ids, t: {}, s: {}, at: ts(-1e6), ...o })); await party(['m1', 'm2', 'm3']); await seed(async (d) => { await setDoc(doc(d, 'parties/P2'), { name: 'Q', lead: 'm4', ids: ['m4'], t: {}, s: {}, at: ts(-1e6) }); await friends(d, 'm1', 'm4'); });
    await t('open my door', put(a, 'm1')); await t('with my spot and route', put(a, 'm1', { c: '9v6kpvx12', w: '9v6kpvx12'.repeat(20) })); await x('a route of 21', put(a, 'm1', { c: '9v6kpvx12', w: '9v6kpvx12'.repeat(21) })); await x('half a corner', put(a, 'm1', { w: '9v6kp' })); await x("somebody else's door", put(b, 'm1')); await x('for a party I am not in', put(a, 'm1', { p: 'P2' })); await x('for no party', put(a, 'm1', { p: 'nope' })); await x('open for an hour', put(a, 'm1', { x: ts(36e5) })); await x('already over', put(a, 'm1', { x: ts(-1e3) })); await x('extra field', put(a, 'm1', { lat: 30.2 })); await x('a missing field', setDoc(doc(a, 'mates/m1'), { p: 'P1', x: ts(17e4), f: 1 })); await x('a rough door', put(a, 'm1', { d: '9v6kpvx' })); await x('odd room', put(a, 'm1', { r: 'Fish Supper!' })); await x('floor 0', put(a, 'm1', { f: 0 })); await x('floor 19', put(a, 'm1', { f: 19 })); await x('not signed in', put(out, 'm1'));
    await t('party member looks', look(b, 'm1')); await t('I look at mine', look(a, 'm1')); await t('nobody there', look(b, 'm9')); await x('a friend outside the party', look(e, 'm1')); await x('a stranger', look(f, 'm1')); await x('not signed in looks', look(out, 'm1'));
    for (const [n, d] of [['member', b], ['stranger', f]]) { await x(n + ' lists doors', getDocs(collection(d, 'mates'))); await x(n + ' asks for a party', getDocs(query(collection(d, 'mates'), where('p', '==', 'P1'), limit(5)))); } await x('shut the door for somebody', deleteDoc(doc(b, 'mates/m1')));
    /* run out */ await seed((d) => setDoc(doc(d, 'mates/m1'), way({ x: ts(-1e3) }))); await x('a door that ran out', look(b, 'm1')); await t('open again', put(a, 'm1'));
    /* leaving and being removed */ await t('member still sees it', look(c, 'm1')); await t('m3 leaves', updateDoc(doc(c, 'parties/P1'), { ids: arrayRemove('m3'), 't.m3': del(), 's.m3': del(), 'ls.m3': del() })); await x('an ex-member looks', look(c, 'm1')); await x('an ex-member opens a door', put(c, 'm3')); await t('put back', party(['m1', 'm2', 'm3'])); await t('the leader removes m2', updateDoc(doc(a, 'parties/P1'), { ids: arrayRemove('m2'), 't.m2': del(), 's.m2': del(), 'ls.m2': del() })); await x('a removed member looks', look(b, 'm1')); await t('put back', party(['m1', 'm2', 'm3']));
    /* the owner left: the old door helps nobody */ await seed((d) => setDoc(doc(d, 'mates/m3'), way())); await party(['m1', 'm2']); await x('an ex-member\'s old door', look(b, 'm3')); await party(['m1', 'm2', 'm3']);
    /* blocked, either way */ const shut = (who, ids) => seed((d) => setDoc(doc(d, 'blocks', who), { ids })); await shut('m1', ['m2']); await x('I blocked them', look(b, 'm1')); await t('the third one may', look(c, 'm1')); await t('m2 opens', put(b, 'm2')); await x('I blocked them and look myself', look(a, 'm2')); await shut('m1', []); await shut('m2', ['m1']); await x('they blocked me', look(b, 'm1')); await shut('m2', []); await t('nobody blocked', look(b, 'm1'));
    /* visiting m1: whoever m1 can't stand doesn't learn where m1 is from the visitor */ await t('m2 visits m1', put(b, 'm2', { d: '', r: '', c: '9v6kpvx12', h: 'm1' })); await t('m1 sees the visitor', look(a, 'm2')); await t('m3 too', look(c, 'm2')); await shut('m1', ['m3']); await x('m1 blocked m3', look(c, 'm2')); await shut('m1', []); await shut('m3', ['m1']); await x('m3 blocked m1', look(c, 'm2')); await shut('m3', []); await x('a visitor opens a door', put(b, 'm2', { h: 'm1' })); await x('visiting myself', put(b, 'm2', { d: '', h: 'm2' })); await x('visiting an outsider', put(b, 'm2', { d: '', h: 'm4' })); await party(['m2', 'm3'], { lead: 'm2' }); await x('the host left', look(c, 'm2'));
    await t('close', deleteDoc(doc(a, 'mates/m1')));
  },
  async fights() {
    const [a, b, c] = ['q1', 'q2', 'q3'].map(db); await seed(async (d) => { await friends(d, 'q1', 'q2'); await setDoc(doc(d, 'parties/P9'), { name: 'P', lead: 'q1', ids: ['q1', 'q2'], t: {}, s: {}, at: ts(-1e6) }); });
    const me = (n, o = {}) => ({ n, lv: 3, look: { id: 'hoodie' }, gear: '{}', pw: 12.5, ar: 3, hp: 90, ...o }), ask = (u, o = {}) => ({ users: ['q1', 'q2'], by: u, st: 'ask', at: now(), beat: now(), p: { [u]: me(u) }, ...o }), W = 'duels/q1_q2';
    await x('stranger challenges', setDoc(doc(c, 'duels/q1_q3'), { ...ask('q3'), users: ['q1', 'q3'] })); await x('challenge in their name', setDoc(doc(a, W), ask('q2'))); await x('write both sides', setDoc(doc(a, W), ask('q1', { p: { q1: me('q1'), q2: me('q2') } }))); await t('look when there is none', getDoc(doc(a, W))); await t('challenge', setDoc(doc(a, W), ask('q1')));
    await x('say yes for them', updateDoc(doc(a, W), { 'p.q2': me('q2'), st: 'on', beat: now() })); await x('replace a waiting one', setDoc(doc(b, W), ask('q2'))); await x('stranger reads', getDoc(doc(c, W))); await t('my duels', getDocs(query(collection(b, 'duels'), where('users', 'array-contains', 'q2')))); await x('all duels', getDocs(collection(b, 'duels')));
    await x('hit before a yes', updateDoc(doc(a, W), { 'p.q1.a': { t: 1, mv: 'Jab', d: [9], p: false, st: false }, beat: now() })); await t('yes', updateDoc(doc(b, W), { 'p.q2': me('q2'), st: 'on', beat: now() })); await t('a blow', updateDoc(doc(a, W), { 'p.q1.a': { t: 1, mv: 'Jab', d: [9], p: false, st: false }, beat: now() })); await t('what it did', updateDoc(doc(b, W), { 'p.q2.h': { t: 1, hp: 81, took: [9] }, beat: now() }));
    await x('decide their health', updateDoc(doc(a, W), { 'p.q2.h': { t: 1, hp: 0, took: [90] }, beat: now() })); await x('a novel', updateDoc(doc(a, W), { 'p.q1.gear': 'x'.repeat(701), beat: now() })); await x('stranger joins', updateDoc(doc(c, W), { 'p.q3': me('q3'), beat: now() })); await t('over', updateDoc(doc(b, W), { st: 'over', beat: now() })); await t('again', setDoc(doc(b, W), ask('q2'))); await t('no thanks', deleteDoc(doc(a, W)));
    const Z = 'raids/P9', r0 = (u, o = {}) => ({ by: u, foe: 'fly_tipper', lv: 7, fl: 1, base: 200, max: 200, hp: 200, at: now(), beat: now(), who: { [u]: { d: 0, on: true } }, ...o });
    await x('outsider starts', setDoc(doc(c, Z), r0('q3'))); await x('half dead already', setDoc(doc(a, Z), r0('q1', { hp: 5 }))); await t('start a boss', setDoc(doc(a, Z), r0('q1'))); await x('replace it', setDoc(doc(b, Z), r0('q2'))); await x('outsider looks', getDoc(doc(c, Z)));
    const hit = (d, u, n, m = n) => updateDoc(doc(d, Z), { hp: inc(-n), [`who.${u}.d`]: inc(m), beat: now() }); await t('hit', hit(a, 'q1', 30)); await x('hit before joining', hit(b, 'q2', 30)); await x('claim more than it lost', hit(a, 'q1', 10, 90)); await x('one giant hit', hit(a, 'q1', 201)); await x('heal it', hit(a, 'q1', -10));
    await x('join for nothing off its max', updateDoc(doc(b, Z), { 'who.q2': { d: 0, on: true }, max: inc(50), beat: now() })); await x('join with damage', updateDoc(doc(b, Z), { 'who.q2': { d: 50, on: true }, max: inc(50), hp: inc(50), beat: now() })); await t('join', updateDoc(doc(b, Z), { 'who.q2': { d: 0, on: true }, max: inc(130), hp: inc(130), beat: now() })); await x('join twice', updateDoc(doc(b, Z), { 'who.q2': { d: 0, on: true }, max: inc(130), hp: inc(130), beat: now() }));
    await x('hit for somebody else', hit(a, 'q2', 20)); await Promise.all([t('both hit at once', hit(a, 'q1', 145)), t('both hit at once', hit(b, 'q2', 145))]); await t('still here', updateDoc(doc(a, Z), { beat: now() })); await x('throw them out', updateDoc(doc(a, Z), { 'who.q2.on': false, beat: now() })); await t('leave', updateDoc(doc(b, Z), { 'who.q2.on': false, beat: now() })); await t('the last hit', hit(a, 'q1', 10)); await x('hit it when it is down', hit(a, 'q1', 5)); await t('the next boss', setDoc(doc(b, Z), r0('q2')));
  },
  async cards() {
    for (const u of ['ann', 'bob', 'cat', 'dan']) await t('own card ' + u, setDoc(doc(D[u], 'players', u), card(u)));
    await x('other card', setDoc(doc(D.ann, 'players/bob'), card('ann')));
    await x('extra field', setDoc(doc(D.ann, 'players/ann'), card('ann', { gps: '1,2' })));
    await t('a detailed look', setDoc(doc(D.ann, 'players/ann'), card('ann', { look: Object.fromEntries([...Array(60)].map((_, i) => ['k' + i, 'x'])) }))); await x('4 favorites', setDoc(doc(D.ann, 'players/ann'), card('ann', { fav: ['a', 'b', 'c', 'd'] })));
    await x('own favorite', setDoc(doc(D.ann, 'players/ann'), card('ann', { fav: ['ann'] })));
    await t('favorites', setDoc(doc(D.ann, 'players/ann'), card('ann', { fav: ['bob'] })));
    await t('who has me', getDocs(query(collection(D.bob, 'players'), where('fav', 'array-contains', 'bob'), limit(30))));
    await x('all players', getDocs(collection(D.bob, 'players')));
    await x('signed out', getDoc(doc(env.unauthenticatedContext().firestore(), 'players/ann')));
    await seed((d) => setDoc(doc(d, 'guilds/gz'), G0('cat', { at: ts(0) })));
    await x('fake guild badge', setDoc(doc(D.ann, 'players/ann'), card('ann', { gid: 'gz', gn: 'Bin Lids' })));
    await t('guild badge', setDoc(doc(D.cat, 'players/cat'), card('cat', { gid: 'gz', gn: 'Bin Lids' })));
  },
  async friends() {
    await seed(async (d) => { for (const u of ['f1', 'f2', 'f3']) await setDoc(doc(d, 'players', u), card(u)); await setDoc(doc(d, 'blocks/f3'), { ids: ['f1'] }); });
    const a = db('f1'), b = db('f2'), c = db('f3'), P = 'friends/f1_f2', base = { users: ['f1', 'f2'], by: 'f1', st: 'pending', at: now(), pts: 0 };
    await x('instant friends', setDoc(doc(a, P), { ...base, st: 'friends' }));
    await x('request to someone who blocked me', setDoc(doc(a, 'friends/f1_f3'), { ...base, users: ['f1', 'f3'] }));
    await t('request', setDoc(doc(a, P), base));
    await x('accept my own', updateDoc(doc(a, P), { st: 'friends', since: now() }));
    await x('third reads', getDoc(doc(c, P)));
    const send = (D_, me, o, text = 'hi') => { const w = writeBatch(D_); w.set(doc(collection(D_, P + '/msgs')), { by: me, k: 't', t: text, at: now() }); w.update(doc(D_, P), { lm: { by: me, t: 'hi', k: 't', at: now() }, ['un.' + o]: inc(1), ['un.' + me]: 0, ['ls.' + me]: now(), n: inc(1) }); return w.commit(); };
    await x('chat before accept', send(a, 'f1', 'f2'));
    await t('accept', updateDoc(doc(b, P), { st: 'friends', since: now() }));
    await t('chat', send(a, 'f1', 'f2')); await x('chat too fast', send(a, 'f1', 'f2')); await x('too long', send(b, 'f2', 'f1', 'x'.repeat(301)));
    await t('reply', send(b, 'f2', 'f1')); await t('read chat', getDocs(collection(b, P + '/msgs'))); await x('third reads chat', getDocs(collection(c, P + '/msgs')));
    await x('message without summary', setDoc(doc(collection(a, P + '/msgs')), { by: 'f1', k: 't', t: 'x', at: now() }));
    await t('mark read', updateDoc(doc(b, P), { 'un.f2': 0 }));
    await x('clear their unread', updateDoc(doc(b, P), { 'un.f1': 0 }));
    const pts = (n) => { const d = Math.floor(Date.now() / DAYMS); return { pts: inc(n), pd: d, pdp: inc(n), pAt: now() }; };
    await x('too many points', updateDoc(doc(a, P), pts(61))); await t('points', updateDoc(doc(a, P), pts(20))); await x('points too soon', updateDoc(doc(b, P), pts(5)));
    await t('gift', updateDoc(doc(a, P), { 'gift.f2': { at: now() } })); await x('second gift', updateDoc(doc(a, P), { 'gift.f2': { at: now() } })); await x('gift to me', updateDoc(doc(a, P), { 'gift.f1': { at: now() } }));
    await x('open theirs', updateDoc(doc(a, P), { 'gift.f2': del() })); await t('open mine', updateDoc(doc(b, P), { 'gift.f2': del() }));
    await x('read blocks', getDoc(doc(a, 'blocks/f3'))); await t('unfriend', deleteDoc(doc(b, P)));
    await t('save', setDoc(doc(a, 'saves/f1'), { json: '{}', at: now() })); await x('read their save', getDoc(doc(b, 'saves/f1'))); await x('write their save', setDoc(doc(b, 'saves/f1'), { json: '{}', at: now() }));
  },
  async party() {
    const U = ['p1', 'p2', 'p3', 'p4']; const [a, b, c, e] = U.map(db);
    await seed(async (d) => { for (const u of U) await setDoc(doc(d, 'players', u), card(u)); await friends(d, 'p1', 'p2'); await friends(d, 'p1', 'p3'); await friends(d, 'p2', 'p4'); await setDoc(doc(d, 'blocks/p4'), { ids: ['p2'] }); });
    const P = 'parties/x1', p0 = { name: 'Four', lead: 'p1', ids: ['p1'], t: {}, s: {}, at: now() };
    await x('start with others in it', setDoc(doc(a, P), { ...p0, ids: ['p1', 'p2'] })); await t('start', setDoc(doc(a, P), p0));
    const inv = (D_, by, to, o = {}) => setDoc(doc(D_, `invites/p_x1_${to}`), { k: 'p', g: 'x1', to, by, n: 'Four', at: now(), ...o });
    const join = (D_, me, use = true) => { const w = writeBatch(D_); w.update(doc(D_, P), { ids: arrayUnion(me) }); if (use) w.delete(doc(D_, `invites/p_x1_${me}`)); return w.commit(); };
    await x('join uninvited', join(b, 'p2')); await x('invite from outside', inv(b, 'p2', 'p4')); await x('invite with wrong name', inv(a, 'p1', 'p2', { n: 'Prize!' })); await x('invite a stranger', inv(a, 'p1', 'p4'));
    await t('invite', inv(a, 'p1', 'p2')); await t('see my invites', getDocs(query(collection(b, 'invites'), where('to', '==', 'p2')))); await x("see other's invites", getDocs(query(collection(c, 'invites'), where('to', '==', 'p2'))));
    await x('use someone else’s invite', join(c, 'p3')); await x('join and keep the invite', join(b, 'p2', false)); await t('join', join(b, 'p2'));
    await x('invite someone who blocked me', inv(b, 'p2', 'p4')); await t('invite 2', inv(a, 'p1', 'p3')); await t('join 2', join(c, 'p3'));
    await t('list mine', getDocs(query(collection(b, 'parties'), where('ids', 'array-contains', 'p2')))); await x('outsider reads', getDoc(doc(e, P)));
    const st = { h: 80, l: 4, f: 1, w: 'Maul', at: now() };
    await t('status', updateDoc(doc(b, P), { 's.p2': st })); await x("other's status", updateDoc(doc(b, P), { 's.p1': st })); await x('bad status', updateDoc(doc(b, P), { 's.p2': { ...st, h: 500 } }));
    await x('member gives titles', updateDoc(doc(b, P), { 't.p2': 'King' })); await t('leader gives titles', updateDoc(doc(a, P), { 't.p2': 'Snack Bearer' })); await x('huge title', updateDoc(doc(a, P), { 't.p2': 'x'.repeat(200) })); await x('title for a stranger', updateDoc(doc(a, P), { 't.p4': 'x' }));
    await x('member renames', updateDoc(doc(b, P), { name: 'Mine' })); await t('rename', updateDoc(doc(a, P), { name: 'Five' }));
    const say = (D_, me) => { const w = writeBatch(D_); w.set(doc(collection(D_, P + '/msgs')), { by: me, k: 'e', t: 'boss.beaten|rent', at: now() }); w.update(doc(D_, P), { lm: { by: me, t: 'x', k: 'e', at: now() }, ['ls.' + me]: now() }); return w.commit(); };
    await t('party chat', say(b, 'p2')); await x('chat as another', (() => { const w = writeBatch(b); w.set(doc(collection(b, P + '/msgs')), { by: 'p1', k: 't', t: 'x', at: now() }); w.update(doc(b, P), { lm: { by: 'p1', t: 'x', k: 't', at: now() }, 'ls.p1': now() }); return w.commit(); })()); await x('outsider chat', say(e, 'p4')); await x('outsider reads chat', getDocs(collection(e, P + '/msgs')));
    const out = (D_, who, o = {}) => updateDoc(doc(D_, P), { ids: arrayRemove(who), ['t.' + who]: del(), ['s.' + who]: del(), ['ls.' + who]: del(), ...o });
    await x('member removes member', out(b, 'p3')); await t('leader removes', out(a, 'p3')); await x('leader leaves without handing over', out(a, 'p1')); await t('leader leaves', out(a, 'p1', { lead: 'p2' })); await x('old leader back in charge', updateDoc(doc(a, P), { name: 'Hi' })); await x('member of old party reads', getDocs(collection(a, P + '/msgs')));
    await t('last one closes it', deleteDoc(doc(b, P)));
  },
  async guild() {
    const U = ['g1', 'g2', 'g3', 'g4']; const [a, b, c, e] = U.map(db); const P = 'guilds/y1';
    await seed(async (d) => { for (const u of U) await setDoc(doc(d, 'players', u), card(u)); await friends(d, 'g1', 'g2'); await friends(d, 'g2', 'g4'); });
    await x('start rich', setDoc(doc(a, P), G0('g1', { gold: 999 }))); await x('start with upgrades', setDoc(doc(a, P), G0('g1', { up: { yard: 5 } }))); await x('for another', setDoc(doc(a, P), G0('g2'))); await t('found', setDoc(doc(a, P), G0('g1')));
    const inv = (D_, by, to) => setDoc(doc(D_, `invites/g_y1_${to}`), { k: 'g', g: 'y1', to, by, n: 'Bin Lids', at: now() });
    const join = (D_, me, r = 1) => { const w = writeBatch(D_); w.update(doc(D_, P), { ids: arrayUnion(me), ['r.' + me]: r }); w.delete(doc(D_, `invites/g_y1_${me}`)); return w.commit(); };
    await t('invite', inv(a, 'g1', 'g2')); await x('join as officer', join(b, 'g2', 2)); await t('join', join(b, 'g2'));
    await x('invite a stranger', inv(a, 'g1', 'g3')); await t('ask', setDoc(doc(c, P + '/ask/g3'), { n: 'g3', at: now() })); await x('ask for another', setDoc(doc(c, P + '/ask/g4'), { n: 'x', at: now() })); await t('see asks', getDocs(collection(b, P + '/ask'))); await x('outsider sees asks', getDocs(collection(e, P + '/ask')));
    await t('answer the ask', (() => { const w = writeBatch(b); w.set(doc(b, 'invites/g_y1_g3'), { k: 'g', g: 'y1', to: 'g3', by: 'g2', n: 'Bin Lids', at: now() }); return w.commit(); })()); await t('clear ask', deleteDoc(doc(b, P + '/ask/g3'))); await t('join 2', join(c, 'g3'));
    await x('outsider changes', updateDoc(doc(e, P), { gold: 5 })); await t('search', getDocs(query(collection(e, 'guilds'), where('nl', '>=', 'bin'), where('nl', '<=', 'bin\uf8ff'), orderBy('nl'), limit(12))));
    const give = (D_, me, n, had = 0) => updateDoc(doc(D_, P), { gold: inc(n), ['c.' + me + '.g']: had + n });
    await t('give gold', give(b, 'g2', 1000)); await x('give but claim more', updateDoc(doc(b, P), { gold: inc(10), 'c.g2.g': 5000 })); await x('take gold', updateDoc(doc(a, P), { gold: inc(-10), 'c.g1.g': 0 })); await x('give for another', updateDoc(doc(b, P), { gold: inc(10), 'c.g1.g': 10 }));
    await x('member buys', updateDoc(doc(b, P), { gold: inc(-300), 'up.bunks': 1 })); await x('buy at half price', updateDoc(doc(a, P), { gold: inc(-150), 'up.bunks': 1 })); await x('two levels', updateDoc(doc(a, P), { gold: inc(-600), 'up.bunks': 2 })); await t('buy', updateDoc(doc(a, P), { gold: inc(-300), 'up.bunks': 1 })); await x('too dear', updateDoc(doc(a, P), { gold: inc(-1000), 'up.nope': 1 })); await t('buy yard', updateDoc(doc(a, P), { gold: inc(-400), 'up.yard': 1 })); await x('not enough', updateDoc(doc(a, P), { gold: inc(-800), 'up.yard': 2 }));
    const earn = (D_, me, p, o = {}, s = {}) => updateDoc(doc(D_, P), { xp: inc(p), ws: week() * 1e7 + p, gw: week(), gp: 3, ['c.' + me + '.d']: day(), ['c.' + me + '.p']: p, ['c.' + me + '.w']: week() * 1e5 + p, ['c.' + me + '.at']: now(), ...o });
    await x('too much renown', earn(b, 'g2', 201)); await x('renown out of step', earn(b, 'g2', 20, { xp: inc(100) })); await t('renown', earn(b, 'g2', 20)); await x('renown too soon', updateDoc(doc(b, P), { xp: inc(5), ws: inc(5), gp: 3, 'c.g2.p': 25, 'c.g2.w': week() * 1e5 + 25, 'c.g2.at': now() }));
    await t('someone else’s renown', updateDoc(doc(c, P), { xp: inc(5), ws: inc(5), gp: inc(2), 'c.g3': { d: day(), p: 5, w: week() * 1e5 + 5, at: now() } })); await x('week total jumps', updateDoc(doc(a, P), { xp: inc(5), ws: inc(500), gp: inc(2), 'c.g1': { d: day(), p: 5, w: week() * 1e5 + 5, at: now() } }));
    await x('promote myself', updateDoc(doc(b, P), { 'r.g2': 2 })); await x('two masters', updateDoc(doc(a, P), { 'r.g2': 3 })); await t('promote', updateDoc(doc(a, P), { 'r.g2': 2 })); await x('officer changes face', updateDoc(doc(b, P), { motto: 'x' })); await t('face', updateDoc(doc(a, P), { motto: 'Stairs last', perm: { invite: 1, take: 2, spend: 2 } }));
    const send = (D_, me) => { const w = writeBatch(D_); w.set(doc(collection(D_, P + '/msgs')), { by: me, k: 't', t: 'yo', at: now() }); w.set(doc(D_, 'gchat/y1'), { lm: { by: me, t: 'yo', k: 't', at: now() }, ls: { [me]: now() } }, { merge: true }); return w.commit(); };
    await t('guild chat', send(a, 'g1')); await t('guild chat 2', send(c, 'g3')); await x('outsider chat', send(e, 'g4')); await x('outsider summary', getDoc(doc(e, 'gchat/y1'))); await x('outsider reads', getDocs(collection(e, P + '/msgs')));
    // the chest and copies
    const it = '{"k":"maul"}', put = (D_, me, slot, iid = 'i1') => { const w = writeBatch(D_); w.set(doc(D_, `${P}/chest/${slot}`), { iid, it, by: me, at: now() }); w.set(doc(D_, 'items/' + iid), { o: `g/y1/${slot}`, it, by: me, got: false, at: now() }); return w.commit(); };
    const take = (D_, me, slot, iid = 'i1') => { const w = writeBatch(D_); w.delete(doc(D_, `${P}/chest/${slot}`)); w.update(doc(D_, 'items/' + iid), { o: me, got: false, at: now() }); return w.commit(); };
    await x('no such slot', put(b, 'g2', 8)); await t('put', put(b, 'g2', 0)); await x('same thing twice', put(b, 'g2', 1)); await x('onto a full slot', put(c, 'g3', 0, 'i2')); await x('slot without record', setDoc(doc(c, P + '/chest/3'), { iid: 'i9', it, by: 'g3', at: now() })); await x('record without slot', setDoc(doc(c, 'items/i9'), { o: 'g/y1/3', it, by: 'g3', got: false, at: now() }));
    await x('take the record only', updateDoc(doc(c, 'items/i1'), { o: 'g3', got: false, at: now() })); await x('member below take rank', take(c, 'g3', 0)); await x('outsider takes', take(e, 'g4', 0)); await x('empty the slot, keep the record', deleteDoc(doc(a, P + '/chest/0')));
    await t('take', take(a, 'g1', 0)); await x('take twice', take(b, 'g2', 0)); await x('old copy goes back in', put(b, 'g2', 1)); await t('mark collected', updateDoc(doc(a, 'items/i1'), { got: true })); await t('my new things', getDocs(query(collection(a, 'items'), where('o', '==', 'g1'), where('got', '==', false)))); await t('new owner puts it back', put(a, 'g1', 1)); await x('list all items', getDocs(query(collection(a, 'items'), limit(5))));
    const [r1, r2] = await Promise.allSettled([take(a, 'g1', 1), take(b, 'g2', 1)]); await t('two at once: one wins', (async () => { if ((r1.status === 'fulfilled') + (r2.status === 'fulfilled') !== 1) throw new Error('both or neither'); })());
    const out = (D_, who) => updateDoc(doc(D_, P), { ids: arrayRemove(who), ['r.' + who]: del(), ['t.' + who]: del(), ['c.' + who]: del() });
    await x('member removes officer', out(c, 'g2')); await x('officer removes master', out(b, 'g1')); await x('master leaves', out(a, 'g1')); await t('officer removes member', out(b, 'g3')); await x('removed reads chat', getDocs(collection(c, P + '/msgs')));
    await t('hand over', updateDoc(doc(a, P), { lead: 'g2', 'r.g1': 2, 'r.g2': del() })); await x('old master still rules', updateDoc(doc(a, P), { motto: 'me' })); await t('leave', out(a, 'g1')); await t('close', deleteDoc(doc(b, P)));
  },
  async trade() {
    const [a, b, c] = ['t1', 't2', 't3'].map(db);
    await seed(async (d) => { for (const u of ['t1', 't2', 't3']) await setDoc(doc(d, 'players', u), card(u)); await friends(d, 't1', 't2'); });
    const it = '{"k":"spear"}', led = (w, D_, id, tid, me) => w.set(doc(D_, 'items/' + id), { o: 't/' + tid, it, by: me, got: false, at: now() });
    const offer = (D_, tid, me, to, ids, ga = 0, hold = true) => { const w = writeBatch(D_); w.set(doc(D_, 'trades/' + tid), { from: me, to, users: [me, to], st: 'open', a: ids, ai: ids.map(() => it), ga, b: [], bi: [], gb: 0, ca: false, cb: false, at: now() }); if (hold) ids.forEach((i) => led(w, D_, i, tid, me)); return w.commit(); };
    await x('offer to a stranger', offer(a, 'q0', 't1', 't3', ['s1'])); await x('offer nothing', offer(a, 'q0', 't1', 't2', [])); await x('offer without holding it', offer(a, 'q0', 't1', 't2', ['s1'], 0, false)); await x('four things', offer(a, 'q0', 't1', 't2', ['s1', 's2', 's3', 's4'])); await x('same twice', offer(a, 'q0', 't1', 't2', ['s1', 's1']));
    await t('offer', offer(a, 'q1', 't1', 't2', ['s1', 's2', 's3'], 50)); await x('offer it again', offer(a, 'q2', 't1', 't2', ['s1'])); await x('third reads', getDoc(doc(c, 'trades/q1'))); await t('list', getDocs(query(collection(b, 'trades'), where('users', 'array-contains', 't2'))));
    const get = (D_, i, me) => updateDoc(doc(D_, 'items/' + i), { o: me, got: false, at: now() });
    await x('take before the yes', get(b, 's1', 't2')); await x('from says done early', updateDoc(doc(a, 'trades/q1'), { st: 'done', at: now() }));
    const answer = (D_, tid, me, ids, gb = 0) => { const w = writeBatch(D_); w.update(doc(D_, 'trades/' + tid), { st: 'back', b: ids, bi: ids.map(() => it), gb, at: now() }); ids.forEach((i) => led(w, D_, i, tid, me)); return w.commit(); };
    await x('answer own offer', answer(a, 'q1', 't1', ['s9'])); await t('answer', answer(b, 'q1', 't2', ['u1'])); await x('b says done', updateDoc(doc(b, 'trades/q1'), { st: 'done', at: now() })); await x('swap the answer', answer(b, 'q1', 't2', [])); await t('yes', updateDoc(doc(a, 'trades/q1'), { st: 'done', at: now() })); await x('call off a done trade', updateDoc(doc(b, 'trades/q1'), { st: 'off', at: now() }));
    await x('take back what I gave', get(a, 's1', 't1')); await x('third takes', get(c, 's1', 't3')); await t('b collects', get(b, 's1', 't2')); await t('a collects', get(a, 'u1', 't1')); await x('collect twice', get(b, 's1', 't2')); await x('change the thing while collecting', updateDoc(doc(b, 'items/s2'), { o: 't2', it: '{"k":"god"}', got: false, at: now() }));
    await x('delete too early', deleteDoc(doc(a, 'trades/q1'))); await x('mark theirs', updateDoc(doc(a, 'trades/q1'), { cb: true })); await t('mark', updateDoc(doc(a, 'trades/q1'), { ca: true })); await t('mark b', updateDoc(doc(b, 'trades/q1'), { cb: true })); await t('delete', deleteDoc(doc(a, 'trades/q1')));
    await t('offer 2', offer(a, 'q3', 't1', 't2', ['s8'])); await t('decline', updateDoc(doc(b, 'trades/q3'), { st: 'off', at: now() })); await x('decliner takes it', get(b, 's8', 't2')); await t('get it back', get(a, 's8', 't1')); await t('offer it again', offer(a, 'q4', 't1', 't2', ['s8']));
    await t('pure gift answer', answer(b, 'q4', 't2', []));
  },
  async rest() {
    const [a, b, c] = ['v1', 'v2', 'v3'].map(db); await seed(async (d) => { await friends(d, 'v1', 'v2'); });
    const V = 'votes/v1', v0 = { n: 'v1', o: ['a', 'b', 'c'], end: ts(36e5), at: now(), c: {} };
    await x('vote for days', setDoc(doc(a, V), { ...v0, end: ts(2 * DAYMS) })); await t('open a vote', setDoc(doc(a, V), v0)); await x('swap the prizes', setDoc(doc(a, V), { ...v0, o: ['z', 'z', 'z'] })); await x('vote for myself', updateDoc(doc(a, V), { 'c.v1': 1 })); await x('stranger votes', updateDoc(doc(c, V), { 'c.v3': 1 })); await x('option 7', updateDoc(doc(b, V), { 'c.v2': 7 })); await t('vote', updateDoc(doc(b, V), { 'c.v2': 1 })); await x('vote again', updateDoc(doc(b, V), { 'c.v2': 2 })); await x('vote as another', updateDoc(doc(b, V), { 'c.v9': 2 })); await x('stranger reads', getDoc(doc(c, V)));
    const S = 'scores/v1', s0 = (p, o = {}) => ({ n: 'v1', look: null, lv: 2, fl: 1, vc: 50, ws: week() * 1e6 + p, lw: 0, d: day(), p, t: p, at: now(), ...o });
    await x('1001 points', setDoc(doc(a, S), s0(1001))); await x('padded week', setDoc(doc(a, S), s0(10, { ws: week() * 1e6 + 500 }))); await t('score', setDoc(doc(a, S), s0(10))); await x('too soon', setDoc(doc(a, S), s0(20))); await x("other's score", setDoc(doc(b, S), s0(10)));
    await seed((d) => updateDoc(doc(d, S), { at: ts(-1e5), ws: (week() - 1) * 1e6 + 700, d: day() - 7, p: 100, t: 700 }));
    await x('lose last week', setDoc(doc(a, S), s0(20, { t: 720 }))); await t('new week', setDoc(doc(a, S), s0(20, { t: 720, lw: (week() - 1) * 1e6 + 700 }))); await seed((d) => updateDoc(doc(d, S), { at: ts(-1e5) })); await x('points go down', setDoc(doc(a, S), s0(5, { t: 705, lw: (week() - 1) * 1e6 + 700 }))); await t('same day', setDoc(doc(a, S), s0(60, { t: 760, lw: (week() - 1) * 1e6 + 700 })));
    await t('board', getDocs(query(collection(c, 'scores'), where('ws', '>=', week() * 1e6), orderBy('ws', 'desc'), limit(10)))); await x('whole board', getDocs(collection(c, 'scores')));
    await x('anything else', setDoc(doc(a, 'other/x'), { a: 1 }));
  },
};
await Promise.all(Object.entries(setups).map(async ([k, f]) => { try { await f(); } catch (e) { bad++; console.log('CRASH in', k, e.message.slice(0, 300)); } }));
console.log(`${n} checks, ${bad} failed`);
await env.cleanup(); process.exit(bad ? 1 : 0);
