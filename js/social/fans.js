/* Fan Boxes: earned by playing, then your friends vote on what's inside. Data: content/fan-box.js
   The vote is votes.js. When it's over, sealed() puts the box with the others, to be opened in a Safe Room (js/systems/loot.js). */
import FAN from '../../content/fan-box.js'; import * as LT from '../systems/loot.js'; import { S, save, extra } from '../core/save.js'; import { on } from '../core/events.js'; import { weighted, pick } from '../util.js'; import { describe } from './host.js'; import { SOCIAL as D } from '../../content/social.js'; import { TEXT } from '../../content/social-text.js'; import { friends } from './friends.js';
/* three different things of one tier, all for your level */
export function options(level = S.hero.level, rnd = Math.random) { const tier = weighted(FAN.tiers, rnd), pool = [...LT.weaponIds, ...LT.armourIds].filter((id) => LT.mayHold(id, tier, S.floor.number)), out = []; while (out.length < D.votes.options && pool.length) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0]); return out.map((item) => { const raw = { item, tier, level }, d = describe(raw); return { name: d.name, sub: d.sub, tier, raw }; }); }
/* things: the three, as they were voted on · win: which one won · votes: how many votes it had */
export function sealed(things, win, votes, rnd = Math.random) { const tier = things[win].tier, pick = rnd() < (FAN.youPick[tier] || 0), W = FAN.words; return LT.giveBox(['fan', tier], pick ? W.youPick : votes ? W.voted : W.nobody, { holds: pick ? things : [things[win]], pick }); }
export function startFans(SOC, toast) {
  const st = extra('fans', { n: {}, waiting: 0 }); let told = false;
  on('*', (f, name) => { const every = FAN.earn[name]; if (!every || !SOC.online()) return; st.n[name] = (st.n[name] || 0) + 1; if (st.n[name] % every || st.waiting >= FAN.mostWaiting) { save(); return; } st.waiting++; save(); setTimeout(next, 1500); });
  async function next() { if (!st.waiting || !SOC.online() || S.ext.social?.vote) return; if (!friends().length) { if (!told) { told = true; toast(TEXT['fan.nobody'], 4500); } return; } if (await SOC.fanVote(options())) { st.waiting--; save(); toast(TEXT['fan.open'], 4000); } }
  setInterval(next, 20000);
}
