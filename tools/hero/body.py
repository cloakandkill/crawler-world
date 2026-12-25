"""
CRAWLER WORLD: the hero's body, an adult comic-book build: big hands, big feet, real muscles, a face with bones in it.
Eyes, brows, mouth lines, scars and tattoos are drawn on it in the game (content/customize/*). Noses, jaws, ears and
body types are stretches of this one body (js/customize/shape.js), so it stays one file.
"""
from clay import *
EYE = (.079, 2.322)                      # the middle of an eye, seen from the front
def rot(x=0, y=0, z=0): return ry(D(y)) @ rx(D(x)) @ rz(D(z))

def head_clay(nose=True, ears=True):
    g = Clay(.03)
    g.ball((0, 2.375, -.03), (.186, .19, .212)); g.ball((0, 2.33, .03), (.168, .17, .165), .05)                       # skull, face
    g.box((0, 2.215, .045), (.101, .088, .108), .076, .07); g.ball((0, 2.125, .122), (.06, .042, .052), .05); g.both(lambda s: g.cone((s * .035, 2.135, .12), (s * .09, 2.172, .02), .043, .049, .05))                # jaw, chin
    def s_(s):
        g.ball((s * .094, 2.192, .0), (.043, .055, .07), .07); g.ball((s * .098, 2.236, .088), (.05, .07, .066), .06)                                                         # corner of the jaw
        g.ball((s * .112, 2.27, .115), (.05, .034, .05), .06)                                                         # cheekbone
        g.cone((s * .028, 2.368, .19), (s * .118, 2.376, .145), .021, .02, .03)                                        # brow ridge
    g.both(s_)
    g.both(lambda s: g.ball((s * .08, 2.318, .232), (.058, .036, .044), .035, rot(0, s * 18, 0), cut=True))                # eye sockets
    g.both(lambda s: g.ball((s * .079, 2.32, .1455), (.052, .046, .046), .012))                                         # eyeballs behind the lids
    if nose:                                                                                                       # one closed shape: nostrils are painted under it (nostrils()), never cut into it
        g.cone((0, 2.362, .176), (0, 2.264, .234), .0165, .0225, .03); g.ball((0, 2.254, .236), (.0245, .021, .0245), .016)
        g.cone((0, 2.345, .165), (0, 2.258, .205), .017, .027, .02)                                                # solid all the way back into the face: without it you see through behind the nostrils
        g.both(lambda s: g.ball((s * .0235, 2.2475, .217), (.0165, .015, .0195), .014))
    g.ball((0, 2.19, .158), (.07, .05, .045), .035)                                                                    # round the mouth
    g.ball((0, 2.2, .1965), (.042, .0095, .013), .014); g.ball((0, 2.178, .1965), (.036, .0115, .014), .014); g.box((0, 2.1895, .216), (.05, .0014, .016), .001, .007, cut=True)   # lips
    def ear(s):
        R = rot(4, s * -22, s * -6); c = A(s * .192, 2.305, -.028); g.ball(c, (.02, .054, .036), .016, R); g.ball(c + A(s * .017, .008, .012), (.011, .036, .021), .01, R, cut=True); g.ball(c + A(s * .006, -.04, .008), (.013, .017, .016), .012, R); g.ball(c + A(s * -.002, -.002, .03), (.008, .014, .009), .01)
    if ears: g.both(ear)
    return g
def neck(g):
    g.cone((0, 1.9, -.035), (0, 2.16, -.035), .088, .08, .05)
    g.both(lambda s: g.cone((s * .03, 1.955, .055), (s * .088, 2.17, -.03), .017, .018, .03)); g.ball((0, 2.045, .045), (.018, .025, .02), .03)
def torso(g):
    g.ball((0, 1.71, -.02), (.238, .27, .16), .06); g.ball((0, 1.42, -.004), (.18, .24, .132), .1); g.ball((0, 1.235, -.012), (.212, .13, .142), .08)
    def s_(s):
        g.ball((s * .108, 1.768, .088), (.132, .088, .064), .035, rot(0, s * 16, s * -14)); g.cone((s * .16, 1.8, .06), (s * .29, 1.865, .015), .058, .06, .05)   # chest
        g.ball((s * .15, 1.735, -.075), (.115, .19, .085), .06, rot(0, 0, s * 14)); g.cone((s * .17, 1.62, -.03), (s * .135, 1.36, .0), .078, .07, .07)                # back, sides
        g.cone((s * .045, 2.035, -.05), (s * .27, 1.905, -.03), .055, .062, .06)                                         # neck to shoulder
        g.cone((s * .035, 1.9, .068), (s * .24, 1.918, .03), .013, .016, .035)                                           # collarbone
        for y, r in ((1.575, .034), (1.5, .036), (1.415, .05)): g.ball((s * .041, y, .11), (.038, r, .026), .02)         # stomach
        g.ball((s * .1, 1.185, -.092), (.112, .115, .095), .04)                                                          # seat
    g.both(s_); g.ball((0, 1.62, -.205), (.018, .24, .035), .05, cut=True)                                               # the spine's furrow
def arm(g, s):
    p = lambda v: side(v, s); u = norm(EL - SH); f = norm(WR - EL)
    g.ball(p(SH + A(.014, -.012, 0)), (.092, .118, .094), .05, rot(0, 0, s * 24))                                             # shoulder
    g.cone(p(SH), p(EL), .072, .058, .03); g.ball(p(SH + u * .2 + A(0, 0, .036)), A(.056, .115, .052), .03, frame(p(u), FWD)); g.ball(p(SH + u * .2 + A(.012, .01, -.04)), A(.056, .135, .05), .03, frame(p(u), FWD))   # upper arm
    g.cone(p(EL), p(WR), .058, .043, .03); g.ball(p(EL + f * .1 + A(.014, .01, .012)), A(.066, .125, .062), .03, frame(p(f), FWD)); g.ball(p(EL + f * .12 + A(-.022, -.02, .004)), A(.045, .12, .05), .03, frame(p(f), FWD)); g.ball(p(EL + A(.0, .0, -.04)), .032, .03)
HAND_U = norm(KN - WR)
def hand(g, s):
    p = lambda v: side(v, s); h = HAND_U; fw = norm(A(.05, .08, 1) - h * (A(.05, .08, 1) @ h)); out = np.cross(fw, h)          # h: to the fingertips, fw: thumb side, out: back of the hand (away from the body)
    if out[0] < 0: out = -out
    q = lambda a, b, c: WR + h * a + fw * b + out * c                                                                        # along, across, back
    g.cone(p(WR), p(q(.05, 0, 0)), .04, .045, .02); R = np.stack([p(out), p(h), p(fw)], 1); g.box(p(q(.088, .002, .0)), (.03, .062, .062), .028, .025, R)
    g.ball(p(q(.062, .046, -.014)), (.03, .04, .032), .025, R); g.ball(p(q(.07, -.045, -.014)), (.024, .046, .026), .025, R)
    for i, (b, L, r) in enumerate(((.05, .118, .0195), (.0185, .13, .02), (-.014, .121, .0193), (-.045, .098, .0175))):
        a0 = .138 - .009 * abs(i - 1.2); k = q(a0, b, .004); m = q(a0 + L * .44, b * 1.12, .002); e = q(a0 + L * .74, b * 1.14, -.018); t = q(a0 + L * .97, b * 1.12, -.04)
        g.cone(p(q(.08, b * .8, .004)), p(k), r, r * 1.06, .012); g.cone(p(k), p(m), r * 1.04, r, .009); g.cone(p(m), p(e), r, r * .95, .006); g.cone(p(e), p(t), r * .95, r * .84, .006)
    g.cone(p(q(.04, .045, -.01)), p(q(.082, .083, -.022)), .029, .024, .02); g.cone(p(q(.082, .083, -.022)), p(q(.122, .097, -.03)), .0235, .0215, .01); g.cone(p(q(.122, .097, -.03)), p(q(.152, .1, -.036)), .021, .0175, .008)
def leg(g, s):
    p = lambda v: side(v, s)
    g.cone(p(HIP + A(.0, -.02, 0)), p(KNEE + A(0, .06, 0)), .116, .07, .05); g.ball(p((.158, .96, .03)), (.095, .21, .09), .05); g.ball(p((.135, .93, -.045)), (.088, .2, .075), .04); g.ball(p((.185, .8, .045)), (.045, .09, .045), .03); g.ball(p((.115, .775, .045)), (.042, .08, .045), .03)
    g.ball(p((.166, .662, .052)), (.052, .056, .038), .03); g.cone(p(KNEE), p(ANK), .072, .047, .04); g.ball(p((.196, .47, -.048)), (.05, .13, .052), .03); g.ball(p((.142, .455, -.045)), (.046, .125, .052), .03); g.cone(p((.17, .6, .035)), p((.18, .2, .0)), .036, .03, .03)
def foot(g, s):
    p = lambda v: side(v, s); g.ball(p((.182, .055, -.062)), (.05, .056, .055), .04); g.cone(p((.182, .12, -.03)), p((.186, .058, .075)), .05, .04, .05); g.box(p((.19, .04, .08)), (.052, .034, .075), .032, .04, rot(0, s * 6, 0)); g.ball(p((.135, .115, -.03)), .02, .02); g.ball(p((.228, .108, -.04)), .02, .02)
    for i, (x, z, r, L) in enumerate(((.156, .148, .027, .05), (.192, .155, .0195, .044), (.216, .148, .018, .038), (.237, .137, .017, .032), (.255, .122, .016, .026))): g.cone(p((x, .034, z - .03)), p((x + (.002 if i else -.004), .026, z + L * .75)), r, r * .92, .009)
    g.fn(lambda P: -P[:, 1], (-.5, -.2, -.3), (.5, 0, .4), .012, cut=True) if False else None

def body():
    """the pieces of the body as clay, and the whole of it as one field"""
    g = Clay(.03); torso(g); neck(g); h = head_clay(); g.S = h.S + g.S if False else g.S
    whole = Clay(.03); torso(whole); neck(whole); whole.S += [(f, lo, hi, .035 if i == 0 else k, cut, src) for i, (f, lo, hi, k, cut, src) in enumerate(h.S)]
    for s in (1, -1): arm(whole, s); hand(whole, s); leg(whole, s); foot(whole, s)
    return whole, h
WHOLE, HEAD = body(); BODY['field'] = WHOLE

def finger_weights(P, W):
    """the hand's points go to the palm, the fingers, their tips or the thumb"""
    for s, k in ((1, '.L'), (-1, '.R')):
        q = side(P, s); h = W[:, BI['hand' + k]].copy()
        if h.max() <= 0: continue
        along = (q - WR) @ HAND_U; fw = norm(A(.05, .08, 1) - HAND_U * (A(.05, .08, 1) @ HAND_U)); ac = (q - WR) @ fw
        th = ss(ac, .058, .07) * ss(along, .165, .15) * ss(along, .035, .07); f = ss(along, .13, .15) * (1 - th); t = ss(along, .185, .205) * f
        W[:, BI['hand' + k]] = h * (1 - th - f); W[:, BI['thumb' + k]] += h * th; W[:, BI['fingers' + k]] += h * (f - t); W[:, BI['tips' + k]] += h * t
    return W
def body_weights(P):
    W = finger_weights(P, weights(P))
    for s, k in ((1, '.L'), (-1, '.R')): f = W[:, BI['foot' + k]].copy(); t = ss(P[:, 2], .1, .135); W[:, BI['foot' + k]] = f * (1 - t); W[:, BI['toe' + k]] += f * t
    return W
def soft_cheeks(V, k=.72):
    """light falls on the cheeks as if they were rounder than they are, so that a face has no hard patches of shade"""
    g = Clay(.1); g.ball((0, 2.365, -.02), (.19, .2, .21)); g.ball((0, 2.215, .05), (.125, .14, .145)); n = grad(WHOLE, V, .004); m = grad(g, V, .01); x, y, z = np.abs(V[:, 0]), V[:, 1], V[:, 2]
    w = k * off_nose(V) * ss(x, .012, .034) * ss(z, .0, .07) * ss(y, 2.09, 2.125) * ss(y, 2.312, 2.28) * ss(x, .185, .165); n = n * (1 - w)[:, None] + m * w[:, None]; return n / np.linalg.norm(n, axis=1)[:, None]
NOSELESS, EARLESS = head_clay(nose=False), head_clay(ears=False)
def off_nose(V): return ss(NOSELESS(V), .007, .0015)                     # 1 on the cheeks and lip, 0 on the nose itself
def nostrils(P): return np.where((P[:, 1] < 2.247) & (P[:, 2] > .19), np.sqrt(((np.abs(P[:, 0]) - .0135) / .0078) ** 2 + ((P[:, 2] - .2285) / .0105) ** 2) - 1, 4.) * .008
def solid_head():
    """stops the build when anything goes straight through the head (a gap behind the nose, say)"""
    from skimage.measure import euler_number
    g = np.stack(np.meshgrid(np.arange(-.26, .26, .004), np.arange(2.1, 2.6, .004), np.arange(-.27, .3, .004), indexing='ij'), -1); n = 1 - euler_number(WHOLE(g.reshape(-1, 3)).reshape(g.shape[:3]) < 0, 3)
    if n: raise ValueError(f'{n} hole(s) straight through the head: look behind the nose and the ears')
def make(quality=1.):
    """the skin, cut into parts so that the face and hands get the most triangles"""
    solid_head(); o = Out('body'); q = quality; W_ = body_weights; ov = .02
    hs = lambda P: np.maximum(arm_t(P, 1)[0] * (P[:, 0] > 0), arm_t(P, -1)[0] * (P[:, 0] < 0)); isarm = lambda P: np.maximum(arm_share(P, 1)[0] * (P[:, 0] > 0), arm_share(P, -1)[0] * (P[:, 0] < 0)) > .5
    lip = lambda P: np.where(P[:, 2] > .15, np.sqrt((P[:, 0] / .047) ** 2 + ((P[:, 1] - 2.1885) / .0235) ** 2) - 1, 9.) * .02
    V, F = mesh(WHOLE, .0066, int(7600 * q), (-.26, 2.06, -.27), (.26, 2.6, .3), lambda P: P[:, 1] > 2.085); o.add((V, F), 'skin', 0, 'human', W_, N=soft_cheeks, field=WHOLE, ao=1.05, pat=False, ao_min=.2, paint=[(nostrils, 'skin', -.62)])
    f = o.parts[-1]; x, y, z = np.abs(f['V'][:, 0]), f['V'][:, 1], f['V'][:, 2]; w = ss(x, .075, .05) * ss(z, .13, .16) * ss(y, 2.205, 2.216) * ss(y, 2.33, 2.3); f['O'] = np.maximum(f['O'], .8 * w)            # no black pits beside the nose
    cut = ARM_L[2] + .012
    V, F = mesh(WHOLE, .0135, int(6400 * q), (-.92, .95, -.3), (.92, 2.15, .3), lambda P: (P[:, 1] < 2.085 + ov) & np.where(isarm(P), hs(P) < cut + ov, P[:, 1] > 1.06 - ov)); o.add((V, F), 'skin', 0, 'human', W_, field=WHOLE, pat=False, ao_min=.2)
    for s in (1, -1):
        mine = lambda P, s=s: P[:, 0] * s > 0
        a, b = side(A(.64, .93, -.12), s), side(A(1.0, 1.34, .24), s); V, F = mesh(WHOLE, .0062, int(1700 * q), np.minimum(a, b), np.maximum(a, b), lambda P, s=s: mine(P) & (hs(P) > cut) & isarm(P)); o.add((V, F), 'skin', 0, 'human', W_, field=WHOLE, pat=False, ao_min=.15)
        a, b = side(A(-.02, .1, -.25), s), side(A(.34, 1.12, .25), s); V, F = mesh(WHOLE, .015, int(1150 * q), np.minimum(a, b), np.maximum(a, b), lambda P, s=s: mine(P) & (P[:, 1] < 1.06) & (P[:, 1] > .17 - ov)); o.add((V, F), 'skin', 0, 'human', W_, field=WHOLE, pat=False, ao_min=.2)
        a, b = side(A(.06, -.05, -.16), s), side(A(.33, .22, .26), s); V, F = mesh(WHOLE, .0085, int(900 * q), np.minimum(a, b), np.maximum(a, b), lambda P, s=s: mine(P) & (P[:, 1] < .17)); V[:, 1] = np.maximum(V[:, 1], .004); o.add((V, F), 'skin', 0, 'human', W_, field=WHOLE, pat=False, ao_min=.2)
    return o
