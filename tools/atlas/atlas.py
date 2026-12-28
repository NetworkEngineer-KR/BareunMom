"""BodyParts3D 4.0 (CC BY 4.0, (c) The Database Center for Life Science) 형상 읽기"""
import json, gzip, functools, numpy as np
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from paths import ATLAS
D = ATLAS; A = json.load(open(D + 'atlas.json'))
@functools.lru_cache(None)
def chunk(i): return gzip.decompress(open(D + A['chunks'][i]['gzip'], 'rb').read())
def part(p):
    b = chunk(p['chunk']); n = p['vertexCount']; v = np.frombuffer(b, np.float32, n * 3, p['positions']).reshape(-1, 3).astype(np.float64)
    f = np.frombuffer(b, np.uint32, p['indexCount'], p['indices']).reshape(-1, 3).astype(np.int64)
    if f.max() >= n: raise ValueError(p['name'])
    return v, f
