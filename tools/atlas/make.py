"""python3 make.py 출력폴더 [px/단위]  → 도판 4장과 plates.js"""
import sys, pickle, os
sys.argv = [sys.argv[0]] + (sys.argv[1:] or ['out', '4'])
from plates import *
from head import head
from PIL import Image
from paths import PKL as ck
if '--fresh' in sys.argv or not os.path.exists(ck): pickle.dump(build(1), open(ck, 'wb'))
M = pickle.load(open(ck, 'rb')); os.makedirs(OUT, exist_ok=True)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
cs = np.concatenate([m.vertices for k, _, m in M if k == 'b_cspine']); sk = np.concatenate([m.vertices for k, _, m in M if k == 'b_skull']); c1 = cs[cs[:, 1] > cs[:, 1].max() - .03].mean(0)
CHIN = sk[:, 1].min(); HP = head((CHIN - .008, sk[:, 1].max() + .008, np.ptp(sk[:, 0]) + .014, (sk[:, 2].min() + sk[:, 2].max()) / 2 + .003)); FACE = (.87, .69, .59); ZN = .006
skin = [m for k, _, m in M if k == 's_skin'][0]
def skinlayer(back, hair=True):
    """얼굴, 손, 발만 남기고 부드럽게 사라지는 피부"""
    c, a, z, ps = paint([(skin.vertices, skin.faces, None, None, FACE, skin.vertex_normals)], back); y, x = ps[..., 1], np.abs(ps[..., 0])
    wr = np.array([.262, .925]); d = np.array([.20, -.98]); al = (x - wr[0]) * d[0] + (y - wr[1]) * d[1]; hand = sm(.0, .05, al) * (x > .17); foot = 1 - sm(.075, .135, y); a1 = a * np.clip(np.maximum(hand, foot), 0, 1)
    ch, ah, zh, ph = paint(HP, back); lim = CHIN - .010 if not back else CHIN + .004
    b_ = lambda q, w: cv2.GaussianBlur(q, (0, 0), w); k_ = b_(ah, 1.3); k_ = k_ * sm(.22, .50, b_(ah, 3.5)); c_ = b_(ch * ah[..., None], 1.3) / np.maximum(b_(ah, 1.3), 1e-3)[..., None]; yb = b_(ph[..., 1] * (ah > 0), 2.) / np.maximum(b_((ah > 0).astype(np.float32), 2.), 1e-3); hr = yb > CHIN + .10; e_ = (cv2.erode((ah > .97).astype(np.uint8), np.ones((7, 7), np.uint8)) == 0) & hr; ch = np.where(e_[..., None], c_, ch); ah = np.where(e_, k_, ah); ph = np.where((ah > 0)[..., None] & (ph[..., 1:2] == 0), np.array([0, CHIN + .15, 0.]), ph)   # 머리카락 가장자리를 부드럽게
    if back: ah = ah * (1 - sm(.048, .060, np.abs(ph[..., 0])) * (1 - sm(CHIN + .018, CHIN + .050, ph[..., 1])))
    else: ah = ah * (1 - (1 - sm(ZN, ZN + .012, ph[..., 2])) * (1 - sm(CHIN + .026, CHIN + .044, ph[..., 1])))   # 턱 아래로 삐져나온 목은 지운다
    ah = ah * sm(lim - .010, lim + .012, ph[..., 1]); return (c, a1), (ch, ah), zh
HIDE = {'frontsup': (set(), set()), 'backsup': (set(), set()),
 'frontdeep': ({'pecmajor','deltoid','biceps','uppertrap','midtrap','lowertrap','scm','obliques','rectusabd','t_alba','sartorius','rectusfem','tfl','t_itb','brachioradialis','lats','glutemax','x_infrahyoid','gastroc','t_tlf','x_suprahyoid'},
               {'pecminor','serratus','transversus','x_intercostal','wristflex','tibant','x_edl','fibularis','vastuslat','vastusmed','x_subclavius','pronator','wristext'}),
 'backdeep': ({'uppertrap','midtrap','lowertrap','lats','t_tlf','deltoid','glutemax','gastroc','t_itb','x_serrpost','tfl','brachioradialis','pecmajor'},
              {'rhomboids','levator','splenius','x_semispinalis','erector','glutemed','soleus','t_achilles','bicepsfem','serratus','obliques','scm','fibularis','x_plantaris'})}
REG = {}
ONE = [a for a in sys.argv if a in HIDE]
if not ONE:   # 메모리를 아끼려고 한 장씩 따로 돌린다
    import subprocess
    for n in HIDE: subprocess.check_call([sys.executable, __file__, OUT, str(PX), n]); REG[n] = json.load(open(f'{OUT}/{n}.json'))
for nm in ONE:
    back = nm.startswith('back'); both, left = HIDE[nm]; it = [m for m in M if m[0][:2] != 's_' and m[0] != 'x_platysma' and m[0] not in both and not (m[0] in left and m[1] in 'LM') and not (nm == 'frontdeep' and m[0] == 'b_ribs' and m[2].vertices[:, 0].mean() > .02)]
    if nm.endswith('sup'): it = [m for m in it if m[0] not in ('temporalis', 'masseter')]
    rgb, a, idm, pos, zz = render(it, back); names = [(k, sd) for k, sd, _ in it]; lab = np.full((H, W), -1, np.int32); keys = sorted(set(names)); kid = {k: i for i, k in enumerate(keys)}; lut = np.array([kid[n] for n in names] + [-1]); lab = lut[idm]
    # 가운데에 하나뿐인 근육
    if nm.endswith('sup'):
        (cb, ab), (ch, ah), zh = skinlayer(back)
        for c, al in ((cb, ab), (ch, ah)): rgb = rgb * (1 - al[..., None]) * np.where(a[..., None] > 0, 1, 0) + c * np.where(a[..., None] > 0, al[..., None], 1.) ; a = np.maximum(a, sm(.35, .75, al)); lab[al > .55] = -1
        from meshes import sideon, mirror   # 씹는 근육은 그리지 않고 누를 자리만 둔다
        hm = trimesh.Trimesh(HP[0][0], HP[0][1], process=False); Z0 = c1[2]
        ex = [('temporalis', sideon([hm], [(.032, 1.600), (.046, 1.616), (.046, 1.642), (.030, 1.664), (.004, 1.670), (-.020, 1.656), (-.024, 1.632), (-.008, 1.612)], .001, .008, 3)), ('masseter', sideon([hm], [(.022, 1.578), (.050, 1.574), (.044, 1.548), (.030, 1.522), (.012, 1.518), (.002, 1.535), (.006, 1.562)], .001, .008, 3))]
        it2 = [(k, sd, q) for k, m in ex for sd, q in (('L', m), ('R', mirror(m)))]; r2, a2, id2, *_ = render(it2, back); v = a2 * (id2 >= 0)
        # 머리 앞면에 보이는 부분만
        for n, (k, sd, _) in enumerate(it2): kid.setdefault((k, sd), len(keys)); keys.append((k, sd)) if (k, sd) not in keys else 0; lab[(id2 == n) & (ah > .5)] = kid[(k, sd)]
    o = np.dstack([rgb * a[..., None], a]); o = cv2.resize(o, (int(400 * PX), int(846 * PX)), interpolation=cv2.INTER_AREA); al = o[..., 3:]; o = np.dstack([np.where(al > 0, o[..., :3] / np.maximum(al, 1e-4), 0), al]); im = (np.clip(o, 0, 1) * 255 + .5).astype(np.uint8); Image.fromarray(im).save(f'{OUT}/{nm}.webp', quality=84, method=6, alpha_quality=80); cv2.imwrite(f'{OUT}/{nm}.png', cv2.resize((o[..., 2::-1] * al + np.array([21, 10, 38]) / 255 * (1 - al)) * 255, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA))
    q = 2.; lo = cv2.resize(lab.astype(np.float32), (int(400 * q), int(846 * q)), interpolation=cv2.INTER_NEAREST).astype(int); R = []
    for (k, sd), i in kid.items():
        m = (lo == i).astype(np.uint8)
        if m.sum() < 14: continue
        if k[0] != 'b': m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) & ((lo == i) | (lo == -1) | (cv2.erode((lo == i).astype(np.uint8), np.ones((1, 1))) > 0) | True)
        cn, _ = cv2.findContours(cv2.copyMakeBorder(m.astype(np.uint8), 1, 1, 1, 1, cv2.BORDER_CONSTANT), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); ps = []
        for c in cn:
            if cv2.contourArea(c) < 10: continue
            c = c.astype(np.float32)[:, 0]; n = len(c); g = np.exp(-np.arange(-3, 4) ** 2 / 4.); g /= g.sum(); c = np.stack([np.convolve(np.r_[c[-3:, j], c[:, j], c[:3, j]], g, 'valid') for j in (0, 1)], 1); c = cv2.approxPolyDP(c.reshape(-1, 1, 2).astype(np.float32), .8, True)[:, 0]
            if len(c) > 2: ps.append(((c - .5) / q).round(1))
        if not ps: continue
        dt = cv2.distanceTransform((lo == i).astype(np.uint8), cv2.DIST_L2, 5); y, x = np.unravel_index(dt.argmax(), dt.shape); R.append([k, sd, [p.ravel().tolist() for p in ps], [round((x + .5) / q, 1), round((y + .5) / q, 1), round(float(dt.max()) / q, 1)], int(m.sum() / q / q)])
    REG[nm] = sorted(R, key=lambda r: -r[4]); json.dump(REG[nm], open(f'{OUT}/{nm}.json', 'w')); print(nm, os.path.getsize(f'{OUT}/{nm}.webp') // 1024, 'KB', len(R), sorted({r[0] for r in R}))
if ONE: sys.exit()
js = '/* 해부 도판의 구조별 영역. [id, 쪽, [다각형], [이름표 x, y, 여유], 넓이]. BodyParts3D, (c) The Database Center for Life Science, CC BY 4.0 를 렌더링해 만든다. tools/atlas/make.py */\nconst PLATES=' + json.dumps(REG, separators=(',', ':')) + ';\n'; open(OUT + '/plates.js', 'w').write(js); print('plates.js', len(js) // 1024, 'KB')
