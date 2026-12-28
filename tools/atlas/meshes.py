"""BodyParts3D 구조를 앱의 근육 id 로 묶고, 매끈하게 다듬는다. 원본에 없는 근육은 표면 위에 만든다."""
import re, numpy as np
from atlas import A, part
import trimesh
# 앱 id -> 이름 규칙 (Left/Right 는 떼고 비교)
R = {
 'scm':'sternocleidomastoid','scalenes':'scalenus','longuscolli':'longus colli|longus capitis','suboccipitals':'obliquus capitis|rectus capitis posterior','splenius':'splenius','levator':'levator scapulae',
 'uppertrap':'descending part of trapezius','midtrap':'transverse part of trapezius','lowertrap':'ascending part of trapezius','rhomboids':'rhomboid','supraspinatus':'supraspinatus','infraspinatus':'infraspinatus','teresminor':'teres minor','teresmajor':'teres major',
 'deltoid':'deltoid','pecmajor':'pectoralis major','pecminor':'pectoralis minor','serratus':'serratus anterior','obliques':'external oblique',
 'biceps':'biceps brachii','brachialis':'^brachialis$','triceps':'triceps brachii|anconeus','brachioradialis':'brachioradialis','pronator':'pronator teres','wristflex':'flexor carpi|palmaris longus|flexor digitorum superficialis|flexor digitorum profundus|flexor pollicis longus',
 'wristext':'extensor carpi|extensor digitorum$|extensor digiti minimi|extensor indicis|extensor pollicis|abductor pollicis longus','diaphragm':'^diaphragm',
 'erector':'iliocostalis|longissimus|(?<!semi)spinalis thoracis|^spinalis','iliopsoas':'psoas major|iliacus','glutemax':'gluteus maximus','glutemed':'gluteus medius','piriformis':'piriformis','tfl':'tensor fasciae latae',
 'rectusfem':'rectus femoris','vastuslat':'vastus lateralis','vastusmed':'vastus medialis','adductors':'adductor longus|adductor brevis|adductor magnus|adductor minimus|gracilis|pectineus','sartorius':'sartorius',
 'bicepsfem':'biceps femoris','semis':'semitendinosus|semimembranosus','popliteus':'popliteus','gastroc':'gastrocnemius','soleus':'soleus','tibant':'tibialis anterior','tibpost':'tibialis posterior','fibularis':'fibularis longus|fibularis brevis|fibularis tertius',
 # 이름만 보여 주는 구조
 'x_infrahyoid':'sternohyoid|omohyoid|sternothyroid|thyrohyoid','x_suprahyoid':'digastric|mylohyoid|geniohyoid|stylohyoid','x_platysma':'platysma','x_semispinalis':'semispinalis','x_serrpost':'serratus posterior','x_coraco':'coracobrachialis','x_subclavius':'subclavius',
 'x_intercostal':'intercostal muscle|transversus thoracis|levatores costarum','x_supinator':'supinator|pronator quadratus','x_glutemin':'gluteus minimus','x_deeprot':'obturator|gemellus|quadratus femoris','x_vastusint':'vastus intermedius',
 'x_edl':'extensor digitorum longus|extensor hallucis longus','x_fhl':'flexor hallucis longus|flexor digitorum longus','x_plantaris':'plantaris','t_achilles':'calcaneal tendon','t_itb':'iliotibial tract','t_alba':'linea alba',
 'x_hand':'of hand$|pollicis brevis|opponens|adductor pollicis','x_foot':'of foot$|hallucis brevis|adductor hallucis|abductor hallucis|flexor accessorius|flexor digitorum brevis|extensor digitorum brevis',
}
def key(name):
    n = re.sub(r'\b(left|right)\b ?', '', name, flags=re.I).strip().lower()
    for k, p in R.items():
        if re.search(p, n): return k
    return None
BONE = [('b_skull','frontal bone|parietal bone|occipital bone|temporal bone|sphenoid|ethmoid|nasal bone|lacrimal|zygomatic bone|maxilla|palatine|vomer|concha|mandible|tooth|incisor|canine|molar|hyoid'),
 ('b_clavicle','clavicle'),('b_scapula','scapula'),('b_sternum','sternum|manubrium|xiphoid'),('b_ribs','rib\\b|costal cartilage'),('b_cspine','cervical vertebra|atlas$|axis$'),('b_tspine','thoracic vertebra'),('b_lspine','lumbar vertebra'),
 ('b_sacrum','sacrum|coccy'),('b_pelvis','hip bone|ilium|ischium|pubis|pubic symph'),('b_humerus','humerus'),('b_radius','^(left |right )?radius'),('b_ulna','^(left |right )?ulna'),('b_hand','metacarpal|phalanx.*(finger|thumb|hand)|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate'),
 ('b_femur','femur'),('b_patella','patella'),('b_tibia','tibia$'),('b_fibula','fibula$'),('b_foot','metatarsal|phalanx.*toe|talus|calcaneus|navicular|cuboid|cuneiform|sesamoid'),('b_disc','intervertebral|disk|disc')]
def taubin(v, f, it):
    import scipy.sparse as sp
    n = len(v); e = np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]); a = sp.coo_matrix((np.ones(len(e) * 2), (np.r_[e[:, 0], e[:, 1]], np.r_[e[:, 1], e[:, 0]])), (n, n)).tocsr(); a.data[:] = 1; d = np.asarray(a.sum(1)).ravel(); d[d == 0] = 1; M = sp.diags(1 / d) @ a; v = v.copy()
    for _ in range(it):
        for k in (.5, -.52): v += k * (M @ v - v)
    return v
def clean(v, f, sub=1, smooth=6):
    m = trimesh.Trimesh(v, f, process=False); m.merge_vertices(merge_tex=True, merge_norm=True, digits_vertex=5); m.update_faces(m.nondegenerate_faces()); m.update_faces(m.unique_faces()); m.remove_unreferenced_vertices()
    v, f = np.array(m.vertices), np.array(m.faces)
    if smooth: v = taubin(v, f, smooth)
    for _ in range(sub): v, f = trimesh.remesh.subdivide(v, f); v = taubin(v, f, 3)
    return trimesh.Trimesh(v, f, process=False)
def load():
    """(id, 이름, mesh) 목록"""
    out = []
    for p in A['parts']:
        n = p['name']; 
        if p['system'] in ('arterial','venous','nervous','cardiac','respiratory','digestive','reproductive','urinary','endocrine','lymphatic'):
            continue
        k = key(n) if p['system'] in ('muscular','skeletal','connective') else None
        if not k and p['system'] in ('skeletal','connective','muscular','digestive'):
            for b, q in BONE:
                if re.search(q, n, re.I): k = b; break
        if n in ('Skin','Hair of head','Eyebrow'): k = {'Skin':'s_skin','Hair of head':'s_hair','Eyebrow':'s_brow'}[n]
        if k: out.append((k, n, p))
    return out

# ---------- 원본에 없는 근육 ----------
import ctypes, os, subprocess
from paths import raster
C = raster(); P = lambda a: a.ctypes.data_as(ctypes.c_void_p)
def zmap(ms, fn, W, H):
    zb = np.full((H, W), -9, np.float32); tb = np.full((H, W), -1, np.int32); bb = np.zeros((H, W, 2), np.float32)
    for m in ms:
        v = np.ascontiguousarray(fn(m.vertices).astype(np.float32)); f = np.ascontiguousarray(m.faces.astype(np.int32)); C.raster(P(v), P(f), len(f), W, H, P(zb), P(tb), P(bb), 0)
    return zb
import cv2
def fillmap(z, blur):
    k = (z > -8).astype(np.float32); a = np.where(z > -8, z, 0).astype(np.float32); s1 = cv2.GaussianBlur(a, (0, 0), blur * 3); w1 = cv2.GaussianBlur(k, (0, 0), blur * 3)
    a = np.where(k > 0, a, s1 / np.maximum(w1, 1e-3)); return cv2.GaussianBlur(a, (0, 0), blur)
def hull(z, r):
    """튀어나온 곳(갈비뼈 등)을 기준으로 골을 메운다"""
    if not r: return z
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(r * 6) | 1,) * 2); return cv2.morphologyEx(z, cv2.MORPH_CLOSE, k)
def grid(poly, n=120):
    """다각형 안쪽 격자. 가장자리까지의 거리로 두께를 준다"""
    poly = np.array(poly, float); lo, hi = poly.min(0), poly.max(0); W = 400; sc = (W - 9) / max(hi - lo); q = ((poly - lo) * sc + 4)
    H = int((hi - lo)[1] * sc) + 9; WW = int((hi - lo)[0] * sc) + 9; m = np.zeros((H, WW), np.uint8); cv2.fillPoly(m, [np.round(smooth_poly(q)).astype(np.int32)], 255)
    d = cv2.distanceTransform(m, cv2.DIST_L2, 5) / sc; st = max(WW, H) / n; pts = []; idx = -np.ones((int(H / st) + 1, int(WW / st) + 1), int); ths = []
    for a in range(idx.shape[0]):
        for b in range(idx.shape[1]):
            y, x = min(H - 1, int(a * st)), min(WW - 1, int(b * st))
            if m[y, x]: idx[a, b] = len(pts); pts.append(lo + (np.array([x, y]) - 4) / sc); ths.append(d[y, x])
    F = []
    for a in range(idx.shape[0] - 1):
        for b in range(idx.shape[1] - 1):
            i, j, k, l = idx[a, b], idx[a, b + 1], idx[a + 1, b], idx[a + 1, b + 1]
            if i >= 0 and j >= 0 and k >= 0: F.append((i, k, j))
            if j >= 0 and k >= 0 and l >= 0: F.append((j, k, l))
    return np.array(pts), np.array(ths), np.array(F)
def smooth_poly(q, n=10):
    out = []; m = len(q)
    for i in range(m):
        p0, p1, p2, p3 = q[i - 1], q[i], q[(i + 1) % m], q[(i + 2) % m]
        for t in np.linspace(0, 1, n, endpoint=False): out.append(.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    return np.array(out)
AX = np.array([0., 0., -.01])
def cyl(v): return np.stack([np.arctan2(v[:, 0] - AX[0], -(v[:, 2] - AX[2])), v[:, 1], np.hypot(v[:, 0], v[:, 2] - AX[2])], 1)   # 0 = 등쪽 가운데, +x 쪽이 양수
def wrap(ms, poly, th, edge=.012, blur=5, lift=.001, n=120):
    """몸통 둘레를 따라 표면 위에 얹는다. poly: [각도(도), 높이]"""
    W, H = 720, 900; y0, y1 = .8, 1.5
    f = lambda v: (lambda c: np.stack([(np.degrees(c[:, 0]) + 180) * 2, (y1 - c[:, 1]) / (y1 - y0) * H, c[:, 2]], 1))(cyl(v))
    z = fillmap(hull(zmap(ms, f, W, H), blur), blur); poly = np.array(poly, float); sc = np.array([.12 * np.pi / 180, 1.]); p, d, F = grid(poly * sc, n); p = p / sc
    r = z[np.clip(((y1 - p[:, 1]) / (y1 - y0) * H).astype(int), 0, H - 1), np.clip(((p[:, 0] + 180) * 2).astype(int), 0, W - 1)] + lift + th * np.sqrt(1 - (1 - np.clip(d / edge, 0, 1)) ** 2)
    a = np.radians(p[:, 0]); v = np.stack([np.sin(a) * r, p[:, 1], AX[2] - np.cos(a) * r], 1); return trimesh.Trimesh(v, F, process=False)
def sideon(ms, poly, th, edge=.008, blur=4, lift=.0008, fill=0):
    """머리 옆면 위에 얹는다. poly: [앞뒤 z, 높이 y]"""
    W = H = 700; f = lambda v: np.stack([(v[:, 2] + .15) / .3 * W, (1.76 - v[:, 1]) / .3 * H, v[:, 0]], 1)
    z = fillmap(hull(zmap(ms, f, W, H), fill), blur); p, d, F = grid(poly)
    x = z[np.clip(((1.76 - p[:, 1]) / .3 * H).astype(int), 0, H - 1), np.clip(((p[:, 0] + .15) / .3 * W).astype(int), 0, W - 1)] + lift + th * np.sqrt(1 - (1 - np.clip(d / edge, 0, 1)) ** 2)
    return trimesh.Trimesh(np.stack([x, p[:, 1], p[:, 0]], 1), F[:, ::-1], process=False)
def loft(A, B, th, n=26, m=10, bow=0):
    """두 모서리 곡선 사이를 채운 납작한 근육"""
    A, B = np.array(A, float), np.array(B, float); u = np.linspace(0, 1, n); ip = lambda P: np.stack([np.interp(u, np.linspace(0, 1, len(P)), P[:, k]) for k in range(3)], 1); a, b = ip(A), ip(B); V = []; F = []
    nr = np.cross(b - a, np.gradient((a + b) / 2, axis=0)); nr /= np.linalg.norm(nr, axis=1, keepdims=True)
    for i in range(n):
        e = np.sin(np.pi * np.clip(u[i], .03, .97)) ** .5
        for j in range(2 * m):
            t = np.pi * 2 * j / (2 * m); V.append((a[i] + b[i]) / 2 + (b[i] - a[i]) / 2 * np.cos(t) * (.75 + .25 * e) + nr[i] * (np.sin(t) * th * e + bow * e))
    for i in range(n - 1):
        for j in range(2 * m): k = (j + 1) % (2 * m); F += [(i * 2 * m + j, (i + 1) * 2 * m + j, i * 2 * m + k), (i * 2 * m + k, (i + 1) * 2 * m + j, (i + 1) * 2 * m + k)]
    return trimesh.Trimesh(np.array(V), np.array(F), process=False)
def mirror(m): v = m.vertices.copy(); v[:, 0] *= -1; return trimesh.Trimesh(v, m.faces[:, ::-1], process=False)
def extra(G):
    """G: id -> [mesh]. 왼쪽(+x)을 만들고 반대쪽은 뒤집는다"""
    E = {}; ub = G['b_scapula'] + G['b_ribs'] + G['erector'] + G['obliques'] + G['serratus'] + G['b_pelvis'] + G['b_sacrum'] + G['b_tspine'] + G['b_lspine']
    E['lats'] = wrap(ub, [(1, 1.262), (1, 1.18), (2, 1.10), (6, 1.03), (18, .995), (34, 1.022), (52, 1.028), (66, 1.075), (80, 1.14), (92, 1.22), (104, 1.30), (112, 1.352), (100, 1.356), (80, 1.340), (60, 1.312), (44, 1.290), (28, 1.274), (12, 1.266)], .0085, .02, 6)
    E['rectusabd'] = [wrap(G['obliques'], [(180 - a, y) for a, y in p], .005, .008, 5) for p in ([(3, 1.232), (21, 1.226), (23, 1.182), (3, 1.178)], [(3, 1.173), (23, 1.177), (25, 1.125), (3, 1.121)], [(3, 1.116), (25, 1.120), (26, 1.066), (3, 1.062)], [(3, 1.057), (26, 1.061), (26, 1.0), (20, .95), (9, .893), (2.5, .885), (2.5, .95)])]
    ob = [trimesh.Trimesh(m.vertices * [.93, 1, .93], m.faces, process=False) for m in G['obliques']]
    E['transversus'] = wrap(ob, [(176, 1.17), (176, .97), (168, .925), (130, .955), (95, 1.02), (62, 1.04), (62, 1.10), (95, 1.13), (130, 1.165), (155, 1.19)], .003, .02, 8)
    sk = [m for m in G['b_skull']]
    E['temporalis'] = sideon(sk, [(.030, 1.592), (.046, 1.610), (.048, 1.640), (.032, 1.668), (0, 1.682), (-.034, 1.672), (-.052, 1.645), (-.044, 1.618), (-.012, 1.606), (.012, 1.598)], .006, .010, 6, fill=7)
    E['masseter'] = sideon(sk, [(.016, 1.572), (.049, 1.571), (.046, 1.560), (.036, 1.533), (.018, 1.519), (.002, 1.527), (.004, 1.556)], .009, .008, 5, fill=7)
    E['ql'] = loft([(.028, 1.15, -.050), (.034, 1.10, -.047), (.046, 1.035, -.052)], [(.070, 1.142, -.066), (.080, 1.09, -.058), (.094, 1.032, -.052)], .011)
    E['multifidus'] = [loft([(.004, 1.16 - i * .036, -.080 - .004 * (i > 2)), (.007, 1.12 - i * .036, -.082)], [(.012, 1.165 - i * .036, -.074), (.032, 1.115 - i * .036, -.074)], .009) for i in range(5)] + [loft([(.005, .99, -.092), (.008, .93, -.098)], [(.030, .985, -.084), (.018, .92, -.092)], .009)]
    E['t_tlf'] = wrap(ub + [E['lats']] + [mirror(E['lats'])] + E['multifidus'] + [mirror(q) for q in E['multifidus']], [(.3, 1.17), (7, 1.10), (15, 1.05), (25, 1.012), (30, .985), (22, .958), (10, .915), (.3, .885)], .0035, .012, 9, .006, 300)
    # 견갑하근: 어깨뼈 앞면 안쪽 모서리에서 위팔뼈 앞쪽으로 모인다
    sc = np.concatenate([m.vertices for m in G['b_scapula'] if m.vertices[:, 0].mean() > 0]); hu = np.concatenate([m.vertices for m in G['b_humerus'] if m.vertices[:, 0].mean() > 0]); A = []
    for y in np.linspace(np.percentile(sc[:, 1], 88), sc[:, 1].min() + .014, 9):
        q = sc[np.abs(sc[:, 1] - y) < .006]; i = q[:, 0].argmin(); A.append(q[i] + [.007, 0, .004])
    hh = hu[hu[:, 1] > hu[:, 1].max() - .05]; t = hh[hh[:, 2] > hh[:, 2].max() - .012].mean(0); t = np.array([hh[:, 0].min() + .012, hu[:, 1].max() - .022, hh[:, 2].mean() + .012])
    Bp = [t + [0, .010 - .034 * u, -.002 * u] for u in np.linspace(0, 1, 9)]; m1 = loft(A, Bp, .008, 40, 14, .006); m2 = loft(A, Bp, .008, 40, 14, -.006); E['subscapularis'] = m1 if m1.vertices[:, 2].mean() > m2.vertices[:, 2].mean() else m2
    out = []
    for k, m in E.items():
        for q in (m if isinstance(m, list) else [m]): out += [(k, 'L', q), (k, 'R', mirror(q))]
    return out
def build(sub=1):
    """[(id, 쪽, mesh)]"""
    import collections; out = []; G = collections.defaultdict(list)
    for k, n, p in load():
        v, f = part(p); m = clean(v, f, 0 if k in ('s_hair','s_brow','b_skull','x_intercostal','x_foot','x_hand') else (sub if len(f) < 9000 else 0), 4 if k[0] == 'b' else 3 if k == 's_skin' else 6)
        c = m.vertices[:, 0].mean(); out.append((k, 'L' if re.search('left', n, re.I) else 'R' if re.search('right', n, re.I) else ('L' if c > .004 else 'R' if c < -.004 else 'M'), m)); G[k].append(m)
    return out + extra(G)
if __name__ == '__main__':
    import collections
    L = load(); c = collections.Counter(k for k, _, _ in L)
    for k in list(R) + [b for b, _ in BONE] + ['s_skin','s_hair','s_brow']: print(k, c[k], end=' | ')
    used = {p['id'] for _, _, p in L}; print('\n미분류:', sorted({p['name'] for p in A['parts'] if p['id'] not in used and p['system'] in ('skeletal','connective','muscular')}))
