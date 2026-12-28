"""MakeHuman(CC0) 몸으로 앱용 3D 사람 두 명을 만든다. 근육 위치는 BodyParts3D(CC BY 4.0) 스캔에서 옮긴다.
   python3 build.py 출력폴더"""
import os, sys, base64, json, pickle
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../atlas'))
from human import *
import groom
from groom import headfaces
from paths import PKL
from scipy.spatial import cKDTree
from PIL import Image
OUT = sys.argv[1]
par = {b['name']: b['parent'] for b in BM['bones']}; BN = [b['name'] for b in BM['bones']]
SIDE = ['clav', 'sho', 'ua1', 'ua2', 'la1', 'la2', 'hand', 'th1', 'th2', 'f21', 'f22', 'f31', 'f32', 'f41', 'f42', 'f51', 'f52', 'ul1', 'ul2', 'll1', 'll2', 'foot', 'toe1', 'toes']
BONES = ['pelvis', 'sp5', 'sp4', 'sp3', 'sp2', 'sp1', 'nk1', 'nk2', 'nk3', 'head'] + [s + q for q in 'LR' for s in SIDE]
SRC = {'clav': 'clavicle', 'sho': 'shoulder01', 'ua1': 'upperarm01', 'ua2': 'upperarm02', 'la1': 'lowerarm01', 'la2': 'lowerarm02', 'hand': 'wrist', 'th1': 'finger1-1', 'th2': 'finger1-2', 'f21': 'finger2-1', 'f22': 'finger2-2', 'f31': 'finger3-1', 'f32': 'finger3-2', 'f41': 'finger4-1', 'f42': 'finger4-2', 'f51': 'finger5-1', 'f52': 'finger5-2', 'ul1': 'upperleg01', 'ul2': 'upperleg02', 'll1': 'lowerleg01', 'll2': 'lowerleg02', 'foot': 'foot', 'toe1': 'toe1-1', 'toes': 'toe3-1'}
HEAD = {'pelvis': 'root', 'sp5': 'spine05', 'sp4': 'spine04', 'sp3': 'spine03', 'sp2': 'spine02', 'sp1': 'spine01', 'nk1': 'neck01', 'nk2': 'neck02', 'nk3': 'neck03', 'head': 'head'}
for q in 'LR':
    for s in SIDE: HEAD[s + q] = SRC[s] + '.' + q
INV = {v: BONES.index(k) for k, v in HEAD.items()}
def coll(n):
    q = n[-1] if n[-2:] in ('.L', '.R') else ''
    if n.startswith('metacarpal'): return BONES.index('hand' + q)
    if n.startswith('finger') and n[-3] == '3': return coll(n[:-3] + '2.' + q)
    if n.startswith('toe') and n[3] != '1': return BONES.index('toes' + q)
    if n.startswith('toe1'): return BONES.index('toe1' + q)
    if n.startswith('breast'): return INV['spine02']
    if n in INV: return INV[n]
    return coll(par[n]) if par[n] else 0
MAP = np.array([coll(n) for n in BN]); NB = len(BONES)
W = np.zeros((len(BP), NB)); own = np.repeat(np.arange(len(BP)), np.diff(B['wOff'])); np.add.at(W, (own, MAP[B['wBone']]), B['wVal'])
W /= np.maximum(W.sum(1, keepdims=True), 1e-9)
FB, UB = tris(B); UVB = B['uvs'].reshape(-1, 2)
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (5, 3, 1)], float)   # BGR
def flat(solid, paint, base):
    """옷 텍스처: 천의 명암만 살리고 색은 새로 칠한다"""
    s = cv2.imread(A + 'textures/' + solid, 0).astype(float); s = cv2.resize(s, (512, 512)); g = cv2.GaussianBlur(s, (0, 0), 24); d = np.clip(s / np.maximum(g, 1), .85, 1.15)[..., None]; im = np.ones((512, 512, 3)) * rgb(base)
    for (x0, y0, x1, y1), c in paint: im[int(y0 * 512):int(y1 * 512), int(x0 * 512):int(x1 * 512)] = rgb(c)
    return np.clip(im * d, 0, 255)
HB = BONES.index('head'); SKW = headfaces()
def charts():
    """얼굴이 들어 있는 UV 조각의 면"""
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
    e = np.concatenate([UB[:, [0, 1]], UB[:, [1, 2]]]); _, l = cc(sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(UVB),) * 2), directed=False); c = UVB[UB].mean(1); q = (np.abs(c[:, 0] - .84) < .03) & (np.abs(c[:, 1] - .48) < .03); return l[UB[:, 0]] == np.bincount(l[UB[q][:, 0]]).argmax()
HC = charts(); HX, HY, HS = .634, .170, 2048   # 얼굴 조각은 원본 해상도로 따로 담는다
def clip(V, F, A, s):
    """s > 0 인 쪽만 남긴다. A 는 정점마다 딸린 값"""
    X = np.concatenate([V, A], 1); out = [X]; n = len(V); FF = []; memo = {}
    def cut(a, b):
        nonlocal n
        k = (min(a, b), max(a, b))
        if k not in memo: t = s[a] / (s[a] - s[b]); out.append((X[a] + (X[b] - X[a]) * t)[None]); memo[k] = n; n += 1
        return memo[k]
    for f in F:
        p = [i for i in range(3) if s[f[i]] > 0]
        if len(p) == 3: FF.append(f)
        elif len(p) == 1: a = p[0]; FF.append((f[a], cut(f[a], f[(a + 1) % 3]), cut(f[a], f[(a + 2) % 3])))
        elif len(p) == 2: a = 3 - sum(p); q, r = f[(a + 1) % 3], f[(a + 2) % 3]; x, y = cut(f[a], q), cut(f[a], r); FF += [(q, r, x), (r, y, x)]
    X = np.concatenate(out); FF = np.array(FF); u, inv = np.unique(FF.ravel(), return_inverse=True); return X[u][:, :3], inv.reshape(-1, 3), X[u][:, 3:]
def shorts(V):
    """몸의 엉덩이와 허벅지 면을 떠서 매끈하게 펴고 살짝 띄운 반바지. (정점, 면, uv, 가중치, 가려지는 몸 정점)"""
    J = lambda n: V[BM['joints'][n + '____head']].mean(0); N = normals(V, FB); hip, kn = J('upperleg01.L'), J('lowerleg01.L'); yw = hip[1] + .98; leg = W[:, [i for i, b in enumerate(BONES) if b[:2] == 'ul']].sum(1); tor = W[:, [BONES.index(b) for b in ('pelvis', 'sp5', 'sp4', 'sp3')]].sum(1); side = np.where(V[:, :1] >= 0, 1, -1); a = hip * np.array([1, 1, 1]); d = kn - hip; L = np.linalg.norm(d); d /= L; q = V * np.concatenate([side, np.ones_like(side), np.ones_like(side)], 1); t = (q - a) @ d / L
    keep = np.minimum((yw - V[:, 1]) + .10 * (V[:, 2] < 0) * 0, (.50 - t) * L); keep = np.where(leg + tor > .5, keep, -1); f = FB[(leg + tor)[FB].min(1) > .5]; f = f[(keep[f] > -.4).all(1)]; use = np.unique(f); mp = -np.ones(len(V), int); mp[use] = np.arange(len(use)); f = mp[f]; p0 = V[use]; n0 = N[use]; import scipy.sparse as sp
    e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); M = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (len(use),) * 2).tocsr(); M.data[:] = 1; M = sp.diags(1 / np.asarray(M.sum(1)).ravel()) @ M; p = p0.copy()
    for _ in range(26): p = .4 * p + .6 * (M @ p)
    tt = np.clip(t[use], 0, .5); off = .035 + .15 * (tt / .5) ** 1.3; nh = n0.copy()
    for _ in range(10): nh = M @ nh
    nh /= np.linalg.norm(nh, axis=1, keepdims=True); dd = np.einsum('ij,ij->i', p - p0, nh); p = p0 + nh * np.clip(dd, off, off + .16)[:, None]
    for _ in range(3): p = .5 * p + .5 * (M @ p)
    dd = np.einsum('ij,ij->i', p - p0, nh); p = p0 + nh * np.maximum(dd, off)[:, None]
    vv = np.clip((yw - V[use, 1]) / 2.9, 0, 1)
    v, fc, A_ = clip(p, f, np.concatenate([W[use], vv[:, None], V[use]], 1), keep[use]); hid = keep > .34
    q = A_[:, -3:]; sd = np.where(q[fc].mean(1)[:, 0] >= 0, 1, -1); ax_ = np.interp(q[:, 1], [kn[1], hip[1], yw], [kn[0], hip[0], hip[0] * .55]); az = np.interp(q[:, 1], [kn[1], hip[1]], [kn[2], hip[2]]); an = np.arctan2((q[fc][..., 2] - az[fc]), q[fc][..., 0] * sd[:, None] - ax_[fc]); an = np.where((np.ptp(an, axis=1) > np.pi)[:, None], 3.1, an)
    uv = np.stack([.5 + an / np.pi * .48, np.repeat(1 - A_[:, -4][fc][..., None], 1, 2)[..., 0]], 2).reshape(-1, 2); return v, fc, uv, np.arange(len(fc) * 3).reshape(-1, 3), A_[:, :NB], hid
def shortstex(c, stripe):
    im = np.ones((512, 512, 3), np.float32) * rgb(c); r = np.random.default_rng(1); im *= 1 + cv2.GaussianBlur(r.normal(0, 1, (512, 512)).astype(np.float32), (0, 0), 1.2)[..., None] * .05; im[:, 244:268] = rgb(stripe); im[:26] = rgb(c) * .72; im[26:29] = rgb(c) * 1.35; return np.clip(im, 0, 255)
def cloth(n, V, tx, rect):
    v, a, r, w = fit(n, V); F, U = tris(a); return (v, F, a['uvs'].reshape(-1, 2), U, np.einsum('ij,ijk->ik', w, W[r]), tx, rect, 1, None)
def build(V, H, skin, parts, hidden, out, half=False):
    """parts: [(정점, 면, uv, uv면, 가중치, 그림, (x, y, 크기), 종류, 법선)]. 그림은 2048 x 2048 한 장에 모은다"""
    f = np.unique(FB); s = H / np.ptp(V[f, 1]); y0 = V[f, 1].min(); X = lambda v: (v - [0, y0, 0]) * s; k = ~hidden[FB].all(1); NV = normals(V, FB)
    AT = np.zeros((2048, 2048, 4), np.uint8); AT[..., :3] = np.array([140, 172, 212]); AT[..., 3] = 255; AT[:1024, :1024, :3] = cv2.resize(skin, (1024, 1024), interpolation=cv2.INTER_AREA).clip(0, 255); hx, hy = int(HX * HS), int(HY * HS); hc = skin[hy:hy + 1408, hx:].clip(0, 255); AT[:1408, 1032:1032 + hc.shape[1], :3] = hc
    PV, PN, PU, PW, PF, PK = [], [], [], [], [], []; off = 0
    def push(v, N, uvp, U, F, w, kd):
        nonlocal off
        key = F.astype(np.int64) * (len(uvp) + 1) + U; uq, inv = np.unique(key.ravel(), return_inverse=True); vi = uq // (len(uvp) + 1); PV.append(v[vi]); PN.append(N[vi]); PU.append(uvp[uq % (len(uvp) + 1)]); PW.append(w[vi]); PF.append(inv.reshape(-1, 3) + off); PK.append(np.full(len(vi), kd)); off += len(vi)
    px = np.stack([UVB[:, 0], 1 - UVB[:, 1]], 1); ub = px * .5; uh = (np.stack([px[:, 0] * HS - hx + 1032, px[:, 1] * HS - hy], 1)) / 2048
    push(X(V), NV, ub, UB[k & ~HC], FB[k & ~HC], W, 0); push(X(V), NV, uh, UB[k & HC], FB[k & HC], W, 0)
    for v, F, uv, U, w, tx, (rx, ry, rs), kd, N in parts:
        t = cv2.resize(tx.astype(np.float32), (rs, rs), interpolation=cv2.INTER_AREA).clip(0, 255).astype(np.uint8); t = t if t.shape[2] == 4 else np.dstack([t, np.full(t.shape[:2], 255, np.uint8)]); AT[ry:ry + rs, rx:rx + rs] = t; u = np.clip(uv, .003, .997); push(X(v), normals(v, F) if N is None else N, np.stack([(rx + u[:, 0] * rs) / 2048, (ry + (1 - u[:, 1]) * rs) / 2048], 1), U, F, w, kd)
    PV, PN, PU, PW, PF, PK = map(np.concatenate, (PV, PN, PU, PW, PF, PK)); J = np.array([X(V)[BM['joints'][HEAD[b] + '____head']].mean(0) for b in BONES]); tip = {q: X(V)[BM['joints'][f'finger3-3.{q}____tail']].mean(0).round(4).tolist() for q in 'LR'}; top = X(V)[f][:, 1].max()
    # 뼈 4개까지
    o = np.argsort(-PW, 1)[:, :4]; w4 = np.take_along_axis(PW, o, 1); w4 /= w4.sum(1, keepdims=True); q = np.floor(w4 * 255).astype(int); q[:, 0] += 255 - q.sum(1)
    # 가려진 정도: 여러 방향의 깊이 그림으로 셈
    ao = np.zeros(len(PV)); n = 96; ga = np.pi * (3 - 5 ** .5); tot = np.zeros(len(PV)); fi = np.ascontiguousarray(PF.astype(np.int32))
    for i in range(n):
        y = 1 - 2 * (i + .5) / n; r = (1 - y * y) ** .5; d = np.array([np.cos(ga * i) * r, y, np.sin(ga * i) * r]); a = np.cross([0, 1, .01], d); a /= np.linalg.norm(a); b = np.cross(d, a); R = np.stack([a, b, d], 1); p = ((PV + PN * .004) @ R); S = 260; c0 = p[:, :2].min(0); pp = p.copy(); pp[:, :2] = (p[:, :2] - c0) * S + 4; WW, HH = (np.ptp(p[:, :2], axis=0) * S + 9).astype(int)
        q0 = (PV @ R); q0[:, :2] = (q0[:, :2] - c0) * S + 4; q0 = np.ascontiguousarray(q0.astype(np.float32)); zb = np.full((HH, WW), -9, np.float32); tb = np.full((HH, WW), -1, np.int32); bb = np.zeros((HH, WW, 2), np.float32); C.raster(P(q0), P(fi), len(fi), int(WW), int(HH), P(zb), P(tb), P(bb), 0)
        c = np.clip(PN @ d, 0, 1); vis = p[:, 2] > zb[np.clip(pp[:, 1].astype(int), 0, HH - 1), np.clip(pp[:, 0].astype(int), 0, WW - 1)] - .006; ao += c * vis; tot += c
    ao = np.clip(ao / np.maximum(tot, 1e-6), 0, 1)
    mouth = (PK == 0) & (np.abs(PV[:, 0]) < .4 * s) & (PV[:, 1] > (6.30 - y0) * s) & (PV[:, 1] < (6.72 - y0) * s) & (PV[:, 2] > .95 * s); ao = np.where(mouth, np.maximum(ao, .74), ao)   # 입술 사이가 벌어진 것처럼 검게 보이지 않게
    ao = np.where(PK == 3, .55 + .45 * ao, ao)   # 머리카락
    lo, hi = PV.min(0), PV.max(0); b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
    D = {'n': len(PV), 'f': len(PF), 'lo': lo.round(5).tolist(), 'hi': hi.round(5).tolist(), 'joints': J.round(4).tolist(), 'tip': tip, 'top': round(float(top), 4), 'p': b64(((PV - lo) / (hi - lo) * 65535).round().astype('<u2')), 'no': b64((PN * 127).round().astype(np.int8)), 'uv': b64((PU * 65535).round().astype('<u2')), 'bi': b64(o.astype(np.uint8)), 'bw': b64(q.astype(np.uint8)), 'ao': b64((ao * 255).astype(np.uint8)), 'ix': b64(PF.astype('<u2'))}
    cv2.imwrite(OUT + f'/{out}.png', AT); I = Image.fromarray(AT[..., [2, 1, 0, 3]]); I = I.resize((1024, 1024), Image.LANCZOS) if half else I; I.save(f'{OUT}/{out}.webp', quality=82, method=6, exact=True); print(out, len(PV), len(PF), 'data', sum(len(v) for v in D.values() if isinstance(v, str)) // 1024, 'KB tex', os.path.getsize(f'{OUT}/{out}.webp') // 1024)
    return D, PV, PN, PW, PK, J
mo = flat('outfit_male_casualsuit04_solid.jpg', [((0, .42, 1, 1), '#39404f')], '#2f7d83'); g_ = mo[:225, 230:365].copy(); mo[50:140, 240:355] = rgb('#2f7d83'); src = cv2.resize(tex('outfit_male_casualsuit04.jpg'), (512, 512)).astype(int); st = (src[..., 2] > 200) & (src[..., 0] < 110) & (np.arange(512)[:, None] < 205); lg = np.zeros((512, 512), bool); lg[45:125, 235:345] = 1; mo[st & ~lg] = rgb('#d9ecea')
sh = tex('outfit_shoes02.jpg').astype(float); l = sh.mean(2, keepdims=True); sh = np.clip(l * .5 + 130, 0, 255) * np.array([1.02, 1., .98]); sh = np.clip(sh, 0, 255)
R = {}
def grown(V, seed, flip):
    v, F, u, n, b = groom.hair(V, seed); w = W[b]
    if flip: v, n, F = v * [-1, 1, 1], n * [-1, 1, 1], F[:, ::-1]; w = np.eye(NB)[np.full(len(v), HB)]
    return (v, F, u, F, w, groom.strandtex(), (0, 1024, 512), 3, n)
def eyes(V): v, a, r, w = fit('eyes_low-poly', V); F, U_ = tris(a); return (v, F, a['uvs'].reshape(-1, 2), U_, np.einsum('ij,ijk->ik', w, W[r]), groom.eyetex(), (0, 1536, 256), 2, None)
# 환자(운동하는 사람): 상의를 벗고 반바지. 근육이 살갗에 바로 보인다. 엉덩관절 높이가 .85 m 가 되게 맞춘다
VC = groom.man(); fz = np.unique(FB); hipy = (VC[BM['joints']['upperleg01.L____head']].mean(0)[1] - VC[fz][:, 1].min()) / np.ptp(VC[fz][:, 1]); sv, sf, su, sU, sw, hid = shorts(VC)
R['c'], *kw = build(VC, .85 / hipy, groom.paint(VC), [(sv, sf, su, sU, sw, shortstex('#333a54', '#e8e2e6'), (512, 1024, 512), 1, None), grown(VC, 7, 0), eyes(VC)], hid, 'c')
# 검사자
VM = groom.man([('head/head-scale-horiz-decr', -.12), ('chin/chin-width-decr', -.18), ('nose/nose-scale-horiz-decr', -.08), ('chin/chin-bones-incr', .15), ('eyes/l-eye-corner2-up', -.15), ('eyes/r-eye-corner2-up', -.15)]); hm = np.zeros(len(VM), bool)
for n in ('outfit_male_casualsuit04', 'shoes_shoes02'): hm[load('proxies/' + n)[1]['deleteVerts']] = 1
R['m'], *_ = build(VM, 1.77, groom.paint(VM), [cloth('outfit_male_casualsuit04', VM, mo, (512, 1024, 512)), cloth('shoes_shoes02', VM, sh, (512, 1536, 512)), grown(VM, 11, 1), eyes(VM)], hm, 'm', True)

# ---------- 근육 자리 옮기기 ----------
AT_ = pickle.load(open(PKL, 'rb')); import collections
G = collections.defaultdict(list)
for k, sd, m in AT_: G[k].append((sd, m))
def bone(k, x=1): return np.concatenate([m.vertices for sd, m in G[k] if (m.vertices[:, 0].mean() * x > 0 or k in ('b_cspine', 'b_skull', 'b_tspine'))])
top_ = lambda v, d: v[v[:, 1] > v[:, 1].max() - d]; bot = lambda v, d: v[v[:, 1] < v[:, 1].min() + d]
hu, fe, ti, ra, ul = (bone(k) for k in ('b_humerus', 'b_femur', 'b_tibia', 'b_radius', 'b_ulna')); fh = top_(fe, .07); fh = fh[fh[:, 0] < fh[:, 0].min() + .045]; hd = bone('b_hand'); ft = bone('b_foot')
JB = {'sho': top_(hu, .04).mean(0), 'el': bot(hu, .025).mean(0), 'wr': np.concatenate([bot(ra, .015), bot(ul, .02)]).mean(0), 'fin': bot(hd, .02).mean(0), 'hip': fh.mean(0), 'kn': (bot(fe, .03).mean(0) + top_(ti, .02).mean(0)) / 2, 'an': bot(ti, .02).mean(0), 'toe': ft[ft[:, 2] > ft[:, 2].max() - .03].mean(0)}
cs = bone('b_cspine'); JB['t1'] = bot(cs, .02).mean(0) * [0, 1, 1]; JB['c1'] = top_(cs, .03).mean(0) * [0, 1, 1]; sk = bone('b_skull'); JB['top'] = np.array([0, sk[:, 1].max(), sk[:, 2].mean()]); JB['pel'] = JB['hip'] * [0, 1, 1]
PV, PN, PW, PK, J = kw; jn = lambda b: J[BONES.index(b)]
JM = {'sho': jn('ua1L'), 'el': jn('la1L'), 'wr': jn('handL'), 'fin': np.array(R['c']['tip']['L']), 'hip': jn('ul1L'), 'kn': jn('ll1L'), 'an': jn('footL'), 'toe': jn('toesL') + [0, 0, .03], 't1': jn('nk1'), 'c1': jn('head'), 'top': np.array([0, R['c']['top'] - .02, jn('head')[2]]), 'pel': jn('ul1L') * [0, 1, 1]}
mx = np.array([-1, 1, 1])
def frame(a, b, fwd): y = (b - a) / np.linalg.norm(b - a); x = np.cross(y, fwd); x /= np.linalg.norm(x); return np.stack([x, y, np.cross(x, y)], 1)
SEG = {'torso': ('pel', 't1'), 'neck': ('t1', 'c1'), 'head': ('c1', 'top'), 'ua': ('sho', 'el'), 'la': ('el', 'wr'), 'hand': ('wr', 'fin'), 'th': ('hip', 'kn'), 'sh': ('kn', 'an'), 'foot': ('an', 'toe')}
GRP = {'torso': ['pelvis', 'sp5', 'sp4', 'sp3', 'sp2', 'sp1'], 'neck': ['nk1', 'nk2', 'nk3'], 'head': ['head'], 'ua': ['ua1', 'ua2'], 'la': ['la1', 'la2'], 'th': ['ul1', 'ul2'], 'sh': ['ll1', 'll2'], 'foot': ['foot', 'toe1', 'toes']}
Q = np.zeros_like(PV); WS = np.zeros(len(PV)); shw = JB['sho'][0] / JM['sho'][0]
for sg, (a, b) in SEG.items():
    for q in ('LR' if sg in ('ua', 'la', 'hand', 'th', 'sh', 'foot') else ' '):
        ids = [BONES.index(n + q.strip()) for n in GRP.get(sg, [])] if sg != 'hand' else [i for i, n in enumerate(BONES) if n[-1] == q and n[:-1] in ('hand', 'th1', 'th2', 'f21', 'f22', 'f31', 'f32', 'f41', 'f42', 'f51', 'f52')]
        if sg == 'torso': ids += [i for i, n in enumerate(BONES) if n[:-1] in ('clav', 'sho')]
        m = mx if q == 'R' else np.ones(3); a1, b1, a2, b2 = JM[a] * m, JM[b] * m, JB[a] * m, JB[b] * m
        # 팔은 팔꿈치 접힘 방향, 다리는 앞쪽을 기준 축으로 삼는다
        fw1 = np.cross(np.cross(JM['el'] * m - JM['sho'] * m, JM['wr'] * m - JM['el'] * m), b1 - a1) if sg in ('ua', 'la', 'hand') else np.array([0, 0, 1.]) if sg != 'foot' else np.array([0, 1., 0]); fw2 = np.cross(np.cross(JB['el'] * m - JB['sho'] * m, JB['wr'] * m - JB['el'] * m), b2 - a2) if sg in ('ua', 'la', 'hand') else np.array([0, 0, 1.]) if sg != 'foot' else np.array([0, 1., 0])
        f1, f2 = frame(a1, b1, fw1), frame(a2, b2, fw2); s = np.linalg.norm(b2 - a2) / np.linalg.norm(b1 - a1); sc = np.array([shw if sg == 'torso' else s, s, s]); w = PW[:, ids].sum(1); Q += w[:, None] * (((PV - a1) @ f1 * sc) @ f2.T + a2); WS += w
Q /= WS[:, None]
skn = G['s_skin'][0][1]; sp = np.concatenate([skn.vertices, skn.triangles_center]); sn = np.concatenate([skn.vertex_normals, skn.face_normals]); tr = cKDTree(sp); QN = PN
d, i = tr.query(Q, k=24); dn = np.einsum('ijk,ik->ij', sn[i], QN); c = np.where(dn > .2, d, d + .15); j = i[np.arange(len(Q)), c.argmin(1)]; Q2 = sp[j]; print('살갗까지 평균 거리(cm)', (c.min(1).mean() * 100).round(2))
TR = {}
for k, l in G.items():
    if k[:2] in ('b_', 's_', 'x_', 't_'): continue
    p = np.concatenate([np.concatenate([m.vertices, m.triangles_center]) for _, m in l]); TR[k] = cKDTree(p)
ids = list(TR); DM = np.stack([TR[k].query(Q2)[0] for k in ids], 1); ob = PK < 2; best = DM.min(1); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
MU = {}
import scipy.sparse as sps
_, uq = np.unique(np.round(PV, 4), axis=0, return_inverse=True); uq = uq.ravel(); S1 = sps.coo_matrix((np.ones(len(uq)), (uq, np.arange(len(uq)))), (uq.max() + 1, len(uq))).tocsr(); fx = np.frombuffer(base64.b64decode(R['c']['ix']), '<u2').reshape(-1, 3); fu = uq[fx]; e = np.concatenate([fu[:, [0, 1]], fu[:, [1, 2]], fu[:, [2, 0]]]); a = sps.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (uq.max() + 1,) * 2).tocsr(); a.data[:] = 1
nz = lambda m: sps.diags(1 / np.maximum(np.asarray(m.sum(1)).ravel(), 1e-9)) @ m
NBR = S1.T.tocsr() @ (nz(a) @ nz(S1))
for n, k in enumerate(ids):
    d = DM[:, n]; mn = d[ob].min(); w = np.maximum((1 - sm(.004, .020, d - best)) * (1 - sm(.022, .05, d)), .85 * (1 - sm(mn + .006, mn + .030, d))) * ob
    # 이웃끼리 섞어 경계를 매끈하게
    for _ in range(5): w = .4 * w + .6 * (NBR @ w)
    fg_ = PW[:, [i for i, n in enumerate(BONES) if n[:-1] in ('th1', 'th2', 'f21', 'f22', 'f31', 'f32', 'f41', 'f42', 'f51', 'f52', 'toe1', 'toes')]].sum(1); w *= ob * (1 - sm(.0, .3, fg_)) * (1 - .5 * PW[:, [BONES.index('handL'), BONES.index('handR')]].sum(1))
    if k not in ('temporalis', 'masseter'): w *= 1 - sm(.15, .5, PW[:, BONES.index('head')]) * (sm(-.01, .02, PV[:, 2] - J[BONES.index('head')][2]) if k in ('scm', 'suboccipitals', 'splenius', 'uppertrap') else 1)
    if k not in ('temporalis', 'masseter'): w *= 1 - (PW[:, BONES.index('head')] > .5) * (np.abs(PV[:, 0]) > .066) * (PV[:, 2] > J[BONES.index('head')][2] - .03)   # 귀는 물들이지 않는다
    w[w < .06] = 0; q = np.nonzero(w)[0]; MU[k] = [base64.b64encode(np.diff(q, prepend=0).astype('<u2').tobytes()).decode(), base64.b64encode((w[q] * 255).astype(np.uint8).tobytes()).decode()]
print('근육', len(MU), 'KB', sum(len(a) + len(b) for a, b in MU.values()) // 1024)
js = '/* 3D 사람 자료. 몸: MakeHuman (CC0). 근육 자리: BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0. tools/human/build.py 로 만든다 */\n'
js += 'const FIG_BONES=' + json.dumps(BONES, separators=(',', ':')) + ';\nconst FIG_DATA=' + json.dumps(R, separators=(',', ':')) + ';\nconst FIG_MUS=' + json.dumps(MU, separators=(',', ':')) + ';\n'
open(OUT + '/figdata.js', 'w').write(js); print('figdata.js', len(js) // 1024, 'KB')
