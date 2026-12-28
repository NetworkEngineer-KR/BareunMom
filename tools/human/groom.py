"""남자 얼굴 조형, 얼굴 칠하기(눈썹, 속눈썹 선, 입술, 두피), 머리카락 만들기"""
from human import *
U = 'expression/units/asian/'; MIX = {('average', 'average'): .25, ('max', 'average'): .55, ('max', 'min'): .20}; RACE = (.85, .15)
lr = lambda n, w: [('eyes/l-eye-' + n, w), ('eyes/r-eye-' + n, w)]; ck = lambda n, w: [('cheek/l-cheek-' + n, w), ('cheek/r-cheek-' + n, w)]
FACE = lr('scale-incr', .48) + lr('height2-incr', .10) + lr('corner2-up', .25) + lr('epicanthus-out', .25) + lr('bag-decr', .5) + ck('volume-decr', .15) + ck('bones-incr', .2) + [('nose/nose-scale-horiz-decr', .24), ('nose/nose-width1-decr', .12), ('nose/nose-width3-decr', .24), ('nose/nose-nostrils-width-decr', .24), ('nose/nose-point-width-decr', .19), ('nose/nose-scale-depth-incr', .22), ('nose/nose-greek-incr', .18), ('nose/nose-base-up', .15),
  ('mouth/mouth-scale-vert-decr', .15), ('mouth/mouth-lowerlip-volume-decr', .15), ('mouth/mouth-angles-up', .24), ('mouth/mouth-scale-horiz-incr', .30), ('mouth/mouth-trans-backward', .45), (U + 'mouth-corner-puller', .27), ('mouth/mouth-upperlip-volume-decr', .30), ('mouth/mouth-upperlip-height-decr', .45), ('mouth/mouth-lowerlip-height-decr', .30), ('mouth/mouth-scale-depth-decr', .45), ('ears/l-ear-wing-decr', .6), ('ears/r-ear-wing-decr', .6), ('ears/l-ear-scale-decr', .35), ('ears/r-ear-scale-decr', .35), ('head/head-scale-horiz-decr', .45), ('chin/chin-width-decr', .38), ('chin/chin-prominent-incr', .3), ('chin/chin-bones-incr', .25), ('head/head-fat-decr', .35), ('forehead/forehead-scale-vert-decr', .45), ('head/head-scale-vert-decr', .1)]
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
FB, UB = tris(B); UV = B['uvs'].reshape(-1, 2); ZC = .30
BODY = [('torso/torso-muscle-pectoral-incr', .35), ('torso/torso-muscle-dorsi-incr', .25), ('torso/torso-vshape-incr', .30), ('stomach/stomach-tone-incr', .7)]
def man(extra=()): return body('male', MIX, ideal=.6, extra=BODY + FACE + list(extra), race=RACE)
def headfaces():
    W0 = np.zeros(len(BP)); own = np.repeat(np.arange(len(BP)), np.diff(B['wOff'])); bad = ('spine', 'clav', 'should', 'arm', 'wrist', 'finger', 'meta', 'leg', 'foot', 'toe', 'pelvis', 'root', 'breast', 'neck'); hb = [i for i, b in enumerate(BM['bones']) if not any(k in b['name'] for k in bad)]
    np.add.at(W0, own, np.where(np.isin(B['wBone'], hb), B['wVal'], 0)); return W0
def vnoise(p, seed):
    """3차원 값 잡음"""
    r = np.random.default_rng(seed); T = r.random((32, 32, 32)).astype(np.float32); i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + T[(i[..., 0] + a) % 32, (i[..., 1] + b) % 32, (i[..., 2] + c) % 32] * (f[..., 0] if a else 1 - f[..., 0]) * (f[..., 1] if b else 1 - f[..., 1]) * (f[..., 2] if c else 1 - f[..., 2])
    return o
# 머리선: 얼굴 앞(0)에서 뒤(pi)로 도는 각도마다 머리가 나기 시작하는 높이
HL = np.array([(0, 7.80), (.30, 7.79), (.52, 7.75), (.66, 7.66), (.78, 7.46), (.90, 7.30), (.98, 7.02), (1.16, 6.98), (1.22, 7.22), (1.50, 7.34), (1.85, 7.30), (2.05, 7.02), (2.3, 6.84), (3.15, 6.72)])
ang = lambda p: np.arctan2(np.abs(p[..., 0]) * 1.12, p[..., 2] - ZC)
cover = lambda p: p[..., 1] - np.interp(ang(p), HL[:, 0], HL[:, 1])
def mouthline(ax, y, z):
    """두 입술이 만나는 골을 모양에서 찾아 어둡게 할 정도"""
    k = (ax < .25) & (y > 6.40) & (y < 6.62) & (z > 1.15); xb = np.linspace(0, .25, 14); yl = []
    for a, b in zip(xb, xb[1:]):
        q = k & (ax >= a) & (ax < b); yy, zz = y[q], z[q]; g = np.linspace(6.44, 6.60, 33); zm = np.array([zz[np.abs(yy - v) < .006].max() if (np.abs(yy - v) < .006).any() else 9 for v in g]); yl.append(g[zm.argmin()])
    yl = np.convolve(np.pad(yl, 2, 'edge'), np.ones(5) / 5, 'valid'); c = np.interp(ax, (xb[1:] + xb[:-1]) / 2, yl); return np.exp(-((y - c) / .0085) ** 2) * (1 - sm(.165, .228, ax)) * sm(1.05, 1.2, z)
def bake(V, F, U, S):
    """그림의 점마다 몸 위의 자리와 방향"""
    v = np.ascontiguousarray(np.stack([UV[:, 0] * S, (1 - UV[:, 1]) * S, np.zeros(len(UV))], 1).astype(np.float32)); fi = np.ascontiguousarray(U.astype(np.int32)); zb = np.full((S, S), -9, np.float32); tb = np.full((S, S), -1, np.int32); bb = np.zeros((S, S, 2), np.float32); C.raster(P(v), P(fi), len(fi), S, S, P(zb), P(tb), P(bb), 0)
    h = tb >= 0; t = tb[h]; w1, w2 = bb[h][:, 0:1], bb[h][:, 1:2]; g = F[t]; N = normals(V, FB); q = lambda A: A[g[:, 0]] * (1 - w1 - w2) + A[g[:, 1]] * w1 + A[g[:, 2]] * w2; return h, q(V), q(N)
def definition(V, sk):
    """몸통의 근육 골을 옅은 음영으로: 가슴 아래선, 배곧은근 칸, 등 가운데 골. 등 이음매 색도 맞춘다"""
    S = len(sk); W0 = headfaces(); bf = (W0[FB] < .05).all(1); h, p, n = bake(V, FB[bf], UB[bf], S); c = sk[h]; x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; fr = sm(.05, .45, n[:, 2]) * (x < 1.9); bk = sm(.05, .45, -n[:, 2]) * (x < 1.9); g = lambda d, w: np.exp(-(d / w) ** 2)
    T = np.array([146, 178, 216.]); k = (g(x, .22) * bk * sm(.6, 1.0, y) * (1 - sm(5.6, 5.9, y)) * .9)[:, None]; c = c * (1 - k) + T * k
    ab = sm(1.35, 1.6, y) * (1 - sm(2.95, 3.25, y)); sem = np.interp(y, [1.4, 1.9, 2.5, 3.1], [.50, .60, .62, .60]); inside = 1 - sm(sem - .06, sem + .02, x)
    L = .42 * g(x, .085) * ab + .40 * g(x - sem, .15) * ab * sm(1.4, 1.8, y); H = 0
    for y0 in (1.97, 2.36, 2.76): L = L + .26 * g(y - y0 - .03 * np.cos(x * 5), .085) * inside * sm(.02, .16, x) * ab
    for y0 in (2.17, 2.56, 2.93): H = H + g((y - y0) / .15, 1) * g((x - .30) / .17, 1) * ab
    pl = np.interp(x, [0, .3, .7, 1.1, 1.45, 1.75], [3.46, 3.30, 3.27, 3.38, 3.68, 4.1]); L = L + .42 * np.where(y > pl, g(y - pl, .07), g(y - pl, .20)) * sm(.05, .25, x) * (1 - sm(1.45, 1.75, x)) + +.30 * g(x, .12) * sm(3.2, 3.6, y) * (1 - sm(4.4, 4.9, y)); H = H + .8 * g((y - pl - .30) / .22, 1) * g((x - .75) / .5, 1)
    L = np.clip(L, 0, 1) * fr + .42 * g(x, .16) * bk * sm(1.2, 1.9, y) * (1 - sm(4.6, 5.2, y)); c = c * (1 - L[:, None] * [.30, .24, .15]) * (1 + (np.clip(H, 0, 1) * fr)[:, None] * [.05, .045, .03]); sk[h] = np.clip(c, 0, 255); return sk
def paint(V, S=2048):
    """피부 그림(S x S)에 얼굴을 칠한다"""
    sk = cv2.resize(tex('skin_young_asian_male_bare.jpg'), (S, S)).astype(np.float32); org_ = sk; sk = tone(sk, np.ones((S, S), np.float32)); W0 = headfaces(); c = V[FB].mean(1); u = UV[UB]; hf = (W0[FB] > .3).all(1) & (u[..., 0].min(1) > .63) & (u[..., 1].min(1) > .14)
    h, p, n = bake(V, FB[hf], UB[hf], S); col = sk[h]; ax, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; front = sm(.75, 1.0, z)
    mean = np.array([146, 178, 216.]); org = org_[h]; fa = (sm(6.10, 6.55, y) * sm(.45, .75, z))[:, None]; col = col * (1 - fa) + (mean + (col - mean) * .60) * fa   # 붉은기와 얼룩을 줄인다
    g_ = lambda d, w: np.exp(-(d / w) ** 2); mix = lambda col, c2, a: col * (1 - a[:, None]) + np.array(c2, float) * a[:, None]
    ck_ = np.exp(-((ax - .40) / .16) ** 2 - ((y - 6.92) / .14) ** 2) * front; col = mix(col, (128, 146, 214), ck_ * .22)
    # 입술: 과한 분홍을 낮추고 다문 선을 또렷하게
    mo_ = (1 - sm(.27, .40, ax)) * sm(5.92, 6.10, y) * (1 - sm(6.62, 6.72, y)) * sm(1.00, 1.15, z); col = mix(col, mean * .985, mo_ * .72); col = mix(col, mean * .97, np.where(ax > .25, 1, g_(ax - .25, .035)) * (1 - sm(.28, .36, ax)) * g_(y - 6.52, .09) * sm(1.0, 1.1, z) * .9)
    red = org[:, 2] - org[:, 1]; lipc = sm(48, 74, red) * (1 - sm(.165, .225, ax)) * sm(6.33, 6.40, y) * (1 - sm(6.64, 6.70, y)) * sm(1.20, 1.30, z); col = mix(col, (118, 128, 186), lipc * .92); ln = mouthline(ax, y, z); col = mix(col, (78, 78, 126), ln * .66)
    # 눈: 눈알 표면에 가까울수록 속눈썹 선
    ev, *_ = fit('eyes_low-poly', V); e = ev[ev[:, 0] > 0]; ec = (e.min(0) + e.max(0)) / 2; er = np.ptp(e[:, 1]) / 2; pm = np.stack([ax, y, z], 1); d = np.linalg.norm(pm - ec, axis=1) - er; near = (ax > .09) & (ax < .52) & (np.abs(y - ec[1]) < .22) & (z > ec[2]); up = sm(-.03, .02, y - ec[1] - .01)
    col = mix(col, (28, 24, 26), near * np.clip(1 - np.maximum(d, 0) / .030, 0, 1) ** .7 * (.25 + .70 * up)); col = mix(col, (96, 118, 160), near * np.exp(-((d - .062) / .022) ** 2) * up * .30)
    # 눈썹: 곧고 도톰하게, 끝은 살짝 내려오게
    bx = np.array([.100, .16, .25, .36, .44, .505]); yc = np.interp(ax, bx, [7.300, 7.306, 7.316, 7.326, 7.314, 7.284]); hh = np.interp(ax, bx, [.021, .031, .035, .031, .020, .006]); r = (y - yc) / hh; ed = (1 - sm(.55, 1.15, np.abs(r))) * sm(.080, .185, ax) * (1 - sm(.470, .512, ax)) * front
    th = np.interp(ax, bx, [1.25, .95, .55, .25, -.05, -.25]); s_ = -np.sin(th) * ax + np.cos(th) * y; l_ = np.cos(th) * ax + np.sin(th) * y; nz = .6 * vnoise(np.stack([s_ * 95, l_ * 11, np.zeros_like(ax)], 1), 3) + .4 * vnoise(np.stack([s_ * 190, l_ * 20, np.zeros_like(ax)], 1), 4); col = mix(col, (36, 32, 38), np.clip(ed * (.58 + .85 * (nz - .40)), 0, .86))
    # 두피: 옆과 뒤는 짧게 깎은 느낌으로 흐려진다
    cv = cover(p); fz = (vnoise(np.stack([p[:, 0] * 60, p[:, 1] * 9, p[:, 2] * 60], 1), 5) - .5) * .05; side = sm(.75, 1.0, ang(p)); a = sm(-.025, np.where(side > .5, .10, .05), cv + fz - .02) * np.interp(y, [6.7, 7.0, 7.5], [.80, .90, .97]); ear = (np.abs(n[:, 0]) > -1) & (ax > .70 * np.interp(y, [6.7, 7.3], [1, 1])) & (y < 7.36) & (z < .62) & (z > .02); a = a * (1 - ear * sm(.70, .74, ax)); col = mix(col, (30, 27, 30), a)
    sk[h] = np.clip(col, 0, 255); k = np.ones((5, 5), np.uint8)   # 이음매 번짐
    m = h.astype(np.uint8); b = cv2.blur(sk * m[..., None], (9, 9)); w = cv2.blur(m.astype(np.float32), (9, 9)); ring = (cv2.dilate(m, np.ones((9, 9), np.uint8)) > 0) & ~h; sk[ring] = b[ring] / np.maximum(w[ring], 1e-3)[:, None]; q_ = (org_[..., 2] - org_[..., 1] > 78) & (h == 0) & (org_[..., 1] < 135); sk[cv2.dilate(q_.astype(np.uint8), np.ones((9, 9))) > 0] = (92, 92, 150); return definition(V, sk)

def tone(sk, a):
    """몸 전체 살색을 얼굴과 같은 톤으로 고르게 맞춘다"""
    S = len(sk); T = np.array([146, 178, 216.], np.float32); out = sk
    for w_, k_ in ((.022, .85), (.010, .55)): q = cv2.resize(out, (S // 4, S // 4), interpolation=cv2.INTER_AREA); b = cv2.resize(cv2.GaussianBlur(q, (0, 0), S / 4 * w_), (S, S)); out = out * (T / np.maximum(b, 20)) ** k_
    a = cv2.GaussianBlur(a, (0, 0), 6)[..., None]; return np.clip(sk * (1 - a) + out * a, 0, 255)
def eyetex(S=512):
    """흰자는 밝게, 눈동자는 결이 있는 갈색으로, 빛 반사는 두 눈 모두 같은 쪽 위에"""
    e = cv2.resize(tex('eyes_darkbrown.png'), (S, S)).astype(np.float32); c = e[..., :3]; l = c.mean(2, keepdims=True); c = np.clip(l * .35 + 232 * .65 + (c - l) * .30, 0, 255); yy, xx = np.mgrid[:S, :S].astype(np.float32); V = man(); v, a, r_, w = fit('eyes_low-poly', V); F, Ue = tris(a); uv = a['uvs'].reshape(-1, 2); rn = np.random.default_rng(3)
    for sd in (1, -1):
        k = (v[F][:, :, 0] * sd > 0).all(1); vi, ui = F[k].ravel(), Ue[k].ravel(); fr = v[vi][:, 2] > np.quantile(v[vi][:, 2], .72); q = uv[ui][fr] * [S, -S] + [0, S]; p = v[vi][fr][:, :2]; o = q[v[vi][fr][:, 2].argmax()]; M = np.linalg.lstsq(np.c_[p, np.ones(len(p))], q, rcond=None)[0]; R_ = np.ptp(v[vi][:, 1]) / 2; pc = (v[vi].min(0) + v[vi].max(0))[:2] / 2; m = np.r_[pc, 1] @ M; J = M[:2].T; I = np.linalg.inv(J); X = (I[0, 0] * (xx - m[0]) + I[0, 1] * (yy - m[1])) / R_; Y = (I[1, 0] * (xx - m[0]) + I[1, 1] * (yy - m[1])) / R_; rr = np.hypot(X, Y); th = np.arctan2(Y, X); IR = .43
        fib = np.interp(th, np.linspace(-np.pi, np.pi, 180), cv2.GaussianBlur(rn.random((180, 1)).astype(np.float32), (1, 3), 0).ravel()).astype(np.float32); u = rr / IR; ir = np.array([34, 54, 88.]) * (.62 + .55 * fib + .55 * np.clip(-Y / IR, 0, 1) * sm(.35, .6, u))[..., None]; ir = ir * (1 - .72 * sm(.80, 1.0, u))[..., None]; pu = 1 - sm(.36, .44, u); ir = ir * (1 - pu[..., None]) + np.array([14, 12, 14.]) * pu[..., None]; a_ = (1 - sm(.94, 1.06, u))[..., None]; c = c * (1 - a_) + ir * a_
        for (x, y, s_, k_) in ((-.15, .13, .085, .95), (.14, -.14, .045, .35)): g_ = (np.exp(-(((X - x) / s_) ** 2 + ((Y - y) / s_) ** 2) ** 2) * k_)[..., None]; c = c * (1 - g_) + 250 * g_
    e[..., :3] = np.clip(c, 0, 255); e[..., 3] = 255; return e
# ---------- 머리카락 ----------
def strandtex(S=512, cols=4, seed=2):
    """가닥 묶음 그림: 뿌리(위)에서 끝(아래)으로 갈수록 성글어진다"""
    r = np.random.default_rng(seed); K = 3; im = np.zeros((S * K, S * K, 4), np.uint8); cw = S * K // cols
    for c in range(cols):
        n = 34
        for i in range(n):
            x = c * cw + cw * (.10 + .80 * (i + r.random()) / n); y0_ = S * K * .10 * r.random() ** 1.5; L = S * K * (.62 + .36 * r.random() * np.sin(np.pi * (i + .5) / n) ** .4); b = .72 + .75 * r.random() ** 1.6; base = np.array([40, 35, 40]) * b; dx = r.normal(0, cw * .05); pts = [(x + dx * t ** 2 + np.sin(t * 5 + i) * cw * .010, y0_ + (L - y0_) * t) for t in np.linspace(0, 1, 14)]
            for (x0, y0), (x1, y1), t in zip(pts, pts[1:], np.linspace(0, 1, 13)): cv2.line(im, (int(x0), int(y0)), (int(x1), int(y1)), (*[float(min(255, v)) for v in base], 255.), max(1, int(cw * .050 * (1 - t) ** .7 + 1.4)), cv2.LINE_AA)
    out = cv2.resize(im, (S, S), interpolation=cv2.INTER_AREA).astype(np.float32); m = out[..., 3:] > 8; bl = cv2.blur(out[..., :3] * m, (15, 15)) / np.maximum(cv2.blur(m.astype(np.float32), (15, 15))[..., None], 1e-3); out[..., :3] = np.where(m, out[..., :3], bl); return out
def hair(V, seed=7):
    """머리 위쪽은 옆으로 넘긴 결, 옆과 뒤는 짧게. 돌려주는 값: 정점, 면, uv, 법선, 뿌리가 붙은 몸 정점"""
    from scipy.spatial import cKDTree
    r = np.random.default_rng(seed); W0 = headfaces(); N = normals(V, FB); f = FB[(W0[FB] > .3).all(1)]; c = V[f].mean(1); ok = (c[:, 1] > 6.6) & ~((np.abs(c[:, 0]) > .60) & (c[:, 1] < 7.40) & (c[:, 2] > -.05) & (c[:, 2] < .75)); f = f[ok]; a = np.linalg.norm(np.cross(V[f[:, 1]] - V[f[:, 0]], V[f[:, 2]] - V[f[:, 0]]), axis=1)
    k = r.choice(len(f), 26000, p=a / a.sum()); b = r.dirichlet((1, 1, 1), 26000); Q = np.einsum('ij,ijk->ik', b, V[f[k]]); QN = np.einsum('ij,ijk->ik', b, N[f[k]]); QN /= np.linalg.norm(QN, axis=1, keepdims=True); BI = f[k][np.arange(len(k)), b.argmax(1)]; tree = cKDTree(Q)
    def on(p, h):
        d, i = tree.query(p, k=6); w = 1 / (d + 1e-3); w /= w.sum(-1, keepdims=True); s = (Q[i] * w[..., None]).sum(-2); n = (QN[i] * w[..., None]).sum(-2); n /= np.linalg.norm(n, axis=-1, keepdims=True); o = p - n * ((p - s) * n).sum(-1, keepdims=True); return o + n * np.asarray(h)[..., None], n
    cv = cover(Q); top = np.maximum(sm(7.42, 7.66, Q[:, 1] + r.normal(0, .05, len(Q))), (1 - sm(.70, .85, ang(Q))) * (Q[:, 1] > 7.5)); PX = .24   # 가르마 x
    PV, PF, PU, PN, PB = [], [], [], [], []; vo = 0; SEG = 6
    def strip(i, d0, L, hp, wd, bend, roll, col):
        nonlocal vo
        p = Q[i].copy(); d = d0; pts, ns, ws = [], [], []
        for s_ in range(SEG + 1):
            t = s_ / SEG; q, n = on(p[None], np.array([hp(t)])); q, n = q[0], n[0]; d = d + bend * (1 / SEG); d = d - n * (d @ n); d /= np.linalg.norm(d) + 1e-9; w = np.cross(d, n); w = w * np.cos(roll) + n * np.sin(roll); pts.append(q); ns.append(n); ws.append(w); p = p + d * L / SEG
        if min(cover(q) if q[2] > .62 else 1 for q in pts) < -.05: return   # 이마로 흘러내린 가닥은 뺀다
        for s_ in range(SEG + 1):
            t = s_ / SEG; g = wd * (1 - .45 * t ** 2); tn = pts[min(SEG, s_ + 1)] - pts[max(0, s_ - 1)]; tn /= np.linalg.norm(tn) + 1e-9; cn = np.cross(ws[s_], tn); cn = cn if cn @ ns[s_] > 0 else -cn; nn = ns[s_] * .45 + cn * .55
            for e in (-1, 1): PV.append(pts[s_] + ws[s_] * e * g / 2); q = nn + ws[s_] * e * .45; PN.append(q / np.linalg.norm(q)); PU.append(((col + .5 + e * .47) / 4, 1 - .985 * t - .005)); PB.append(BI[i])
        for s_ in range(SEG): o = vo + 2 * s_; PF.extend([(o, o + 1, o + 3), (o, o + 3, o + 2)])
        vo += 2 * (SEG + 1)
    # 옆과 뒤
    ix = np.nonzero((cv > .015) & (top < .55))[0]; sel = poisson(Q[ix], .052, r); 
    for j in ix[sel]:
        q = Q[j]; a_ = ang(q); back = sm(1.0, 2.2, a_); d = np.array([0, -1., 0]) + np.array([0, 0, -1.]) * (.55 * (1 - back)) + r.normal(0, .10, 3); hi = .5 * sm(.02, .35, cv[j]); L = min(.10 + .75 * cv[j], .15 + .16 * hi) + .03 * r.random(); strip(j, d, L, lambda t, H=.006 + .040 * hi + .006 * r.random(): .003 + H * min(1, t * 3) * (1 - .55 * t), .060 + .025 * hi, np.zeros(3), r.normal(0, .15), r.integers(4))
    # 위
    ix = np.nonzero((cv > .012) & (top >= .45))[0]; sel = poisson(Q[ix], .066, r); o = ix[sel]; o = o[np.argsort(Q[o, 2] + .3 * Q[o, 1])]
    for j in o:
        q = Q[j]; fr = sm(.45, 1.0, q[2]); sd = -1 if q[0] < PX + r.normal(0, .02) else 1; ed_ = sm(.35, .62, np.abs(q[0])); dn = np.array([0, -1., 0])
        d = np.array([sd * (.80 if sd < 0 else .55), 0, .62 * (1 - .75 * fr)]) + dn * ed_ * .8 + r.normal(0, .13, 3) + np.array([0, .9, -.10]) * fr; bend = np.array([sd * .55, 0, -.10 * fr]) + dn * (.25 + .6 * ed_); crown = 1 - sm(.05, .45, q[2]); rad = np.array([q[0] - .10, 0, q[2] + .02]); rad /= np.linalg.norm(rad) + 1e-6; d = d * (1 - crown) + (rad * .8 + np.array([sd * .25, -.35, 0]) + r.normal(0, .13, 3)) * crown; bend = bend * (1 - crown) + dn * .5 * crown; L = (.46 + .20 * fr + .10 * r.random()) * (1 - .35 * ed_) * (1 if sd < 0 else .75); H = (.085 + .115 * fr) * (1 - .50 * ed_) * (.75 + .5 * r.random()) * (1 if sd < 0 else .8)
        strip(j, d, L, lambda t, H=H: .006 + H * np.sin(np.pi * min(1, .10 + .72 * t)) ** .8, .105 + .03 * r.random(), bend, r.normal(0, .28), r.integers(4))
    return np.array(PV), np.array(PF, np.int64), np.array(PU), np.array(PN), np.array(PB)
def poisson(P_, rad, r):
    from scipy.spatial import cKDTree
    t = cKDTree(P_); o = r.permutation(len(P_)); dead = np.zeros(len(P_), bool); out = []
    for i in o:
        if dead[i]: continue
        out.append(i); dead[t.query_ball_point(P_[i], rad)] = 1
    return np.array(out)
