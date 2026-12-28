"""원본 자료 위치. 환경변수 BAREUN_DATA 로 바꿀 수 있다 (tools/README.md 참고)"""
import os, ctypes, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.environ.get('BAREUN_DATA', os.path.join(HERE, 'data')); CACHE = os.path.join(HERE, '.cache'); os.makedirs(CACHE, exist_ok=True)
ATLAS = os.path.join(DATA, 'anatomy-model/model/'); ARA = os.path.join(DATA, 'ara3d-data/assets/'); TARGETS = os.path.join(DATA, 'mpfb2/targets/'); PKL = os.path.join(CACHE, 'atlas.pkl')
def raster():
    so = os.path.join(CACHE, 'r.so')
    if not os.path.exists(so): subprocess.check_call(['gcc', '-O3', '-march=native', '-shared', '-fPIC', '-o', so, os.path.join(HERE, 'atlas/r.c'), '-lm'])
    return ctypes.CDLL(so)
