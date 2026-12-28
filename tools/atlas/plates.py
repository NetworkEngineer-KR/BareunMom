"""해부 도판 4장을 렌더링하고 근육 영역(plates.js)을 만든다.  python3 plates.py 출력폴더 [px/단위]"""
import sys, json, math, pickle, os, zlib
import numpy as np, cv2, trimesh
from meshes import build, C, P
OUT = sys.argv[1]; PX = float(sys.argv[2]) if len(sys.argv) > 2 else 4; SS = 1.5; S = PX * SS; U = 478.; W, H = int(400 * S), int(846 * S)
L = np.array([-.42, -.55, .72]); L /= np.linalg.norm(L); HV = L + [0, 0, 1]; HV /= np.linalg.norm(HV)
hx = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
MUS = [hx(c) for c in ('#300610', '#821424', '#c93744', '#f2847a', '#ffc2b4')]; TEN = [hx(c) for c in ('#6f4a44', '#b99184', '#ecd6c9', '#fffaf4')]; BON = [hx(c) for c in ('#5d4a3c', '#b39d85', '#e9dcc8', '#fffcf4')]; SKN = [hx(c) for c in ('#5a2a28', '#b87868', '#edbfae', '#fff0e6')]; HAI = [hx(c) for c in ('#120608', '#2a1416', '#4c2c2a', '#8a6258')]
def ramp(cs, v):
    v = np.clip(v, 0, 1)[..., None] * (len(cs) - 1); o = cs[0] * np.ones(v.shape[:-1] + (3,), np.float32)
    for i in range(len(cs) - 1): k = np.clip(v - i, 0, 1); o = np.where(v >= i, cs[i] * (1 - k) + cs[i + 1] * k, o)
    return o
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# 부채꼴 근육의 꼭짓점(몸 왼쪽 기준)과 힘줄 반경
FAN = {'pecmajor': ((.172, 1.335), .035), 'lowertrap': ((.105, 1.375), .02), 'lats': ((.165, 1.335), .03), 'glutemed': ((.150, .885), .03), 'x_glutemin': ((.150, .885), .025), 'temporalis': ((.056, 1.575), .006), 'infraspinatus': ((.165, 1.385), .025), 'subscapularis': ((.170, 1.395), .022), 'glutemax': ((.19, .70), .0), 'deltoid': ((.215, 1.235), .03), 'pecminor': ((.115, 1.375), .012), 'iliopsoas': ((.075, .79), .02)}
NOTEN = {'t_tlf', 'obliques', 'transversus', 'diaphragm', 'serratus', 'rectusabd', 'midtrap', 'uppertrap', 'lowertrap', 'x_intercostal', 'x_foot', 'x_hand', 'erector', 'masseter', 'rhomboids', 'glutemax'}
def attrs(k, side, m):
    """정점마다 힘줄 정도와 결 좌표를 만든다"""
    v = m.vertices; sg = -1 if side == 'R' else 1; c = v.mean(0); a = np.linalg.svd(v - c, full_matrices=False)[2][0]; s = (v - c) @ a; s = (s - s.min()) / (np.ptp(s) + 1e-9); t = np.zeros(len(v))
    if k in FAN:
        ap, rd = FAN[k]; d = np.hypot(v[:, 0] * sg - ap[0], v[:, 1] - ap[1]); t = 1 - sm(rd * .5, rd * 1.5, d) if rd else t
    elif k not in NOTEN:
        n = 28; q = np.clip((s * n).astype(int), 0, n - 1); ct = np.array([v[q == i].mean(0) if (q == i).any() else c for i in range(n)]); r = np.array([np.sqrt(((v[q == i] - ct[i]) ** 2).sum(1).mean()) if (q == i).sum() > 3 else np.nan for i in range(n)])
        ok = ~np.isnan(r); r = np.interp(np.arange(n), np.arange(n)[ok], r[ok]); r = np.convolve(np.pad(r, 2, 'edge'), np.ones(5) / 5, 'valid'); pk = np.percentile(r, 88); w = np.interp(s * n - .5, np.arange(n), r) / pk
        t = 1 - sm(.36, .62, w); t *= (np.abs(s - s[np.argmax(w)]) > .12)
    # 손목, 발목을 지난 긴 힘줄은 흰색
    if k in ('x_edl', 'x_fhl', 'tibant', 'tibpost', 'fibularis', 'x_plantaris'): t = np.maximum(t, 1 - sm(.12, .20, v[:, 1]))
    if k in ('wristflex', 'wristext'): t = np.maximum(t, 1 - sm(.915, .965, v[:, 1]))
    return t.astype(np.float32), a
def view(v, back): x, y, z = v[:, 0], v[:, 1], v[:, 2]; return np.stack([((-x if back else x) * U + 200) * S, (833 - y * U) * S, (-z if back else z) * U * S], 1).astype(np.float32)
def noise1(t, seed):
    r = np.random.default_rng(seed); n = 4096; o = np.zeros_like(t)
    for f, w in ((1., .55), (2.3, .8), (4.9, .6)):
        a = r.standard_normal(n); u = t * f; i = np.floor(u).astype(np.int64); q = u - i; q = q * q * (3 - 2 * q); o += w * (a[i % n] * (1 - q) + a[(i + 1) % n] * q)
    return o
def render(items, back, ghost=None, skin=None):
    """items: [(id, side, mesh)]. 돌려주는 값: RGBA, 근육 번호 지도"""
    zb = np.full((H, W), -1e9, np.float32); tb = np.full((H, W), -1, np.int32); bb = np.zeros((H, W, 2), np.float32); base = 0; Fs, Ns, Ts, Ps, Is, VO = [], [], [], [], [], 0; ax = []
    for n, (k, side, m) in enumerate(items):
        v = np.ascontiguousarray(view(m.vertices, back)); f = np.ascontiguousarray(m.faces.astype(np.int32)); C.raster(P(v), P(f), len(f), W, H, P(zb), P(tb), P(bb), base); base += len(f)
        nn = m.vertex_normals.astype(np.float32).copy(); nn = nn * [(-1 if back else 1), -1, (-1 if back else 1)]
        t, a = attrs(k, side, m) if k[0] not in 'bs' or k in ('serratus','scm','scalenes','splenius','suboccipitals','subscapularis','supraspinatus','semis','soleus','sartorius','brachialis','brachioradialis','biceps','bicepsfem') else (np.zeros(len(v), np.float32), np.array([0, 1, 0]))
        Fs.append(f + VO); Ns.append(nn); Ts.append(t); Ps.append(m.vertices.astype(np.float32)); Is.append(np.full(len(f), n, np.int32)); VO += len(v); ax.append(a)
    F, N, T, V, I = np.concatenate(Fs), np.concatenate(Ns), np.concatenate(Ts), np.concatenate(Ps), np.concatenate(Is); hit = tb >= 0; tt = tb[hit]; w1, w2 = bb[hit][:, 0:1], bb[hit][:, 1:2]; w0 = 1 - w1 - w2; f = F[tt]
    ip = lambda X: X[f[:, 0]] * w0 + X[f[:, 1]] * w1 + X[f[:, 2]] * w2
    nr = ip(N); nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-9; nr[nr[:, 2] < 0] *= [1, 1, -1]; ten = ip(T[:, None])[:, 0]; pos = ip(V); idm = np.full((H, W), -1, np.int32); idm[hit] = I[tt]; ii = I[tt]
    fib = np.zeros(len(ii), np.float32); gx = np.zeros((len(ii), 2), np.float32); kind = np.array([(1 if it[0][0:2] == 'b_' else 2 if it[0] == 's_skin' else 3 if it[0] in ('s_hair', 's_brow') else 4 if it[0][:2] == 't_' else 0) for it in items])[ii]
    flip = -1 if back else 1
    for n, (k, side, m) in enumerate(items):
        q = ii == n
        if not q.any() or k[:2] in ('b_', 's_'): continue
        p2 = pos[q][:, :2]; sg = -1 if side == 'R' else 1; seed = zlib.crc32((k + side).encode()) % 99991
        if k in FAN: ap = FAN[k][0]; d = p2 - [ap[0] * sg, ap[1]]; ang = np.arctan2(d[:, 1], d[:, 0] * sg); r = np.hypot(d[:, 0], d[:, 1]); t = ang * .11; c = np.stack([-d[:, 1], d[:, 0]], 1) / np.maximum(r, 1e-4)[:, None]; al = r
        else:
            a = ax[n][:2].copy()
            if k == 'obliques': a = np.array([.55 * -sg, -.83])
            if k == 'transversus': a = np.array([1., .05])
            if k == 'midtrap': a = np.array([1., .05])
            if k == 'uppertrap': a = np.array([.55 * sg, -.83])
            if k == 'rectusabd': a = np.array([0, 1.])
            if k == 'masseter': a = np.array([.25 * sg, 1.])
            if k == 'serratus': a = np.array([1. * sg, -.35])
            if k == 'rhomboids': a = np.array([.8 * sg, -.6])
            a /= np.linalg.norm(a) + 1e-9; c1 = np.array([-a[1], a[0]]); t = p2 @ c1; al = p2 @ a; c = np.repeat(c1[None], len(p2), 0)
        wob = noise1(al * 9, seed + 7) * .0006; fr = 640.; f0 = noise1((t + wob) * fr, seed); f1_ = noise1((t + wob + .00045) * fr, seed); fib[q] = f0; gx[q] = c * ((f1_ - f0) * .20)[:, None] * [flip, -1]
    mus = (kind == 0) | (kind == 4); nr2 = nr.copy(); nr2[:, 0] -= gx[:, 0] * np.where(kind == 4, .5, 1); nr2[:, 1] -= gx[:, 1] * np.where(kind == 4, .5, 1); nr2 /= np.linalg.norm(nr2, axis=1, keepdims=True)
    # 틈새 그늘
    z = np.where(hit, zb, np.nan); z0 = np.where(hit, zb, zb[hit].min() if hit.any() else 0).astype(np.float32); ao = np.ones((H, W), np.float32)
    for r, w in ((1.2, .30), (3.5, .34), (10, .30)):
        g = cv2.GaussianBlur(np.where(hit, zb, 0).astype(np.float32), (0, 0), r * S); gw = cv2.GaussianBlur(hit.astype(np.float32), (0, 0), r * S); g = g / np.maximum(gw, 1e-3); ao -= w * np.clip((g - z0) / (r * S * 1.1), 0, 1) * hit
    d = np.clip(nr2 @ L, -1, 1); sp = np.clip(nr2 @ HV, 0, 1); rim = (1 - nr[:, 2]) ** 3; a_ = ao[hit]
    v = (.14 + .72 * (d * .5 + .5) ** 1.35) * (.42 + .58 * a_) + np.where(mus, fib * .022, 0); v -= rim * .16
    tk = np.where(kind == 4, 1., np.clip(ten + fib * .10 * (ten > .02) * (ten < .98), 0, 1))[:, None]; col = ramp(MUS, v) * (1 - tk) + ramp(TEN, v + .10) * tk
    col = np.where((kind == 1)[:, None], ramp(BON, v + .13), col); col = np.where((kind == 2)[:, None], ramp(SKN, v + .13), col); col = np.where((kind == 3)[:, None], ramp(HAI, v), col)
    gl = np.where(kind == 0, .22, np.where(kind == 1, .10, np.where(kind == 2, .07, .12))) + .1 * tk[:, 0]; col = col + (gl * sp ** 34 * a_)[:, None]
    # 경계선: 서로 다른 구조가 만나는 곳을 살짝 어둡게
    e = np.zeros((H, W), np.float32)
    for dy, dx in ((0, 1), (1, 0)): e += (np.roll(idm, (dy, dx), (0, 1)) != idm)
    e = cv2.GaussianBlur(np.minimum(e, 1), (0, 0), .32 * S)[hit]; col *= (1 - .38 * np.clip(e, 0, 1) * (kind != 2))[:, None]
    rgb = np.zeros((H, W, 3), np.float32); rgb[hit] = np.clip(col, 0, 1); return rgb, hit.astype(np.float32), idm, pos, zb

def paint(parts, back, zref=None):
    """텍스처나 단색 피부 층. parts: [(V, F, uv, FU, 그림|색, 법선)]"""
    zb = np.full((H, W), -1e9, np.float32); img = np.zeros((H, W, 3), np.float32); al = np.zeros((H, W), np.float32); nz = np.zeros((H, W, 3), np.float32); PS = np.zeros((H, W, 3), np.float32)
    for V, F, uv, FU, tx, N in parts:
        z1 = np.full((H, W), -1e9, np.float32); tb = np.full((H, W), -1, np.int32); bb = np.zeros((H, W, 2), np.float32); v = np.ascontiguousarray(view(V, back)); f = np.ascontiguousarray(F.astype(np.int32)); C.raster(P(v), P(f), len(f), W, H, P(z1), P(tb), P(bb), 0)
        if N is None: N = trimesh.Trimesh(V, F, process=False).vertex_normals
        h = (tb >= 0) & (z1 > zb); t = tb[h]; w1, w2 = bb[h][:, 0:1], bb[h][:, 1:2]; w0 = 1 - w1 - w2; ip = lambda X, G: X[G[t, 0]] * w0 + X[G[t, 1]] * w1 + X[G[t, 2]] * w2
        n = ip(N, F) * [(-1 if back else 1), -1, (-1 if back else 1)]; n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9; n[n[:, 2] < 0] *= [1, 1, -1]; ps = ip(V, F)
        if isinstance(tx, tuple): c = np.ones((len(t), 1)) * np.array(tx); a = np.ones(len(t))
        else:
            q = ip(uv, FU); th, tw = tx.shape[:2]; m = np.zeros((len(t), tx.shape[2]), np.float32); x, y = q[:, 0] * tw - .5, (1 - q[:, 1]) * th - .5; xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - xi)[:, None], (y - yi)[:, None]; g = lambda a_, b_: tx[np.clip(b_, 0, th - 1), np.clip(a_, 0, tw - 1)]
            m = (g(xi, yi) * (1 - fx) + g(xi + 1, yi) * fx) * (1 - fy) + (g(xi, yi + 1) * (1 - fx) + g(xi + 1, yi + 1) * fx) * fy; c = m[:, 2::-1] / 255; a = np.clip(m[:, 3] / 255 * 1.6 - .2, 0, 1) if m.shape[1] > 3 else np.ones(len(t))
        yx = np.nonzero(h); img[yx] = img[yx] * (1 - a[:, None]) + c * a[:, None]; al[yx] = np.maximum(al[yx], a); k = a > .3; zb[yx[0][k], yx[1][k]] = z1[h][k]; nz[yx[0][k], yx[1][k]] = n[k]; PS[yx[0][k], yx[1][k]] = ps[k]
    h = al > 0; ao = np.ones((H, W), np.float32); zz = np.where(zb > -1e8, zb, 0).astype(np.float32); hk = (zb > -1e8).astype(np.float32)
    for r, w in ((1.5, .30), (5, .30)): g = cv2.GaussianBlur(zz, (0, 0), r * S) / np.maximum(cv2.GaussianBlur(hk, (0, 0), r * S), 1e-3); ao -= w * np.clip((g - zz) / (r * S * 1.2), 0, 1) * hk
    d = nz @ L; wr = np.clip((d + .35) / 1.35, 0, 1)[..., None]; rim = ((1 - np.clip(nz[..., 2], 0, 1)) ** 3)[..., None]; c = img ** 2.2; key = np.array([1.12, 1.03, .97]) * wr ** 1.2; amb = np.array([.34, .27, .30]); o = c * (amb + key) * (.45 + .55 * ao[..., None]); o = o * (1 - .45 * rim) + (np.clip(nz @ HV, 0, 1) ** 26)[..., None] * .05
    return np.clip(o, 0, 1) ** (1 / 2.2), al, zb, PS
