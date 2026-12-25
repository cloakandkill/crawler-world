/* =====================================================================
   BE SEEN OR HIDE: the one switch                  guide: docs/SOCIAL.md
   Shared by the guide's question in the tutorial and the switch in the
   game. Nobody is seen until they've answered: undefined = not asked yet
   (hidden) · true = other players see you · false = hidden.
     import { visible, setVisible, canBeSeen, asked } from './core/visible.js'
     if (canBeSeen() !== 'alone' && !asked()) ... ask, then setVisible(true)
   ===================================================================== */
import { S, save } from './save.js'; import { emit } from './events.js';
export const asked = () => typeof S.settings.visible === 'boolean';
export const visible = () => S.settings.visible === true;
export function setVisible(v) { S.settings.visible = !!v; save(true); emit('visible.changed', { visible: !!v }); }
/* friends who are close by see the exact spot. A second switch, on unless somebody turns it off */
export const exactForFriends = () => S.settings.exactForFriends !== false;
export function setExactForFriends(v) { S.settings.exactForFriends = !!v; save(true); }
/* a third one, for your party only: may they come to the Safe Room nearest you (docs/PARTY-TELEPORT.md)?
   It works on its own, so somebody hidden from everyone can still let their party come. Nobody comes until it's answered */
export const askedToCome = () => typeof S.settings.partyCome === 'boolean';
export const mayCome = () => S.settings.partyCome === true;
export function setMayCome(v) { S.settings.partyCome = !!v; save(true); emit('party.door', { open: !!v }); }
/* 'alone' = this copy of the game has no online play, so don't ask · 'signin' = the answer counts once they sign in · 'ready' */
let state = 'alone'; export const canBeSeen = () => state; export const setState = (v) => { state = v; };
