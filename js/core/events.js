/* =====================================================================
   THE EVENT LIST                                   guide: docs/EVENTS.md
   Everything that happens is said once, here, and whoever cares listens:
   the Showrunner, achievements, the Viewer Count, the game guide, goals.
     emit('fight.won', { monster: 'grout_rat', turns: 3 })
     on('fight.won', (facts) => ...)      on('*', (facts, name) => ...)
   Every event also carries: floor, level, myHealth (%).
   ===================================================================== */
const ears = new Map(); let base = () => ({});
export const LOG = [];                       // the last 200, newest last
export const setBaseFacts = (fn) => { base = fn; };
export function on(name, fn) { if (!ears.has(name)) ears.set(name, new Set()); ears.get(name).add(fn); return () => ears.get(name).delete(fn); }
export function emit(name, facts = {}) {
  const f = { ...base(), ...facts, at: Date.now() }; LOG.push({ name, ...f }); if (LOG.length > 200) LOG.shift();
  for (const k of [name, '*']) for (const fn of [...(ears.get(k) || [])]) { try { fn(f, name); } catch (e) { console.error('[event ' + name + ']', e); } } return f;
}
/* wait for one event: await once('fight.won') */
export const once = (name, test) => new Promise((ok) => { const off = on(name, (f) => { if (!test || test(f)) { off(); ok(f); } }); });
