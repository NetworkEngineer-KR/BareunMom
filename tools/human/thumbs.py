"""동작 136개의 대표 그림을 img/x/*.webp 로 굽는다. python3 thumbs.py [id,...]"""
import sys, io, base64, http.server, threading, os
from PIL import Image
from playwright.sync_api import sync_playwright
W = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../app/src/main/assets/www'))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=W, **k)
    def do_GET(s):
        if s.path == '/t': s.send_response(200); s.send_header('Content-Type', 'text/html'); s.end_headers(); s.wfile.write(b'<!doctype html><meta charset=utf8>'); return
        super().do_GET()
    def log_message(s, *a): pass
sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=sv.serve_forever, daemon=True).start(); only = sys.argv[1].split(',') if len(sys.argv) > 1 else None
os.makedirs(W + '/img/x', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']); g = b.new_page(); g.on('pageerror', lambda e: print('ERR', e)); g.goto(f'http://127.0.0.1:{sv.server_address[1]}/t')
    for x in ('muscles', 'data', 'deep', 'coach', 'scenes', 'scenest', 'figdata', 'fig3d'): g.add_script_tag(url=f'/{x}.js')
    keys = g.evaluate("""async()=>{const L=k=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src='/img/'+k+'.webp';});window.cv=document.createElement('canvas');cv.width=960;cv.height=720;window.S=new Fig.Stage(cv,{img:{c:await L('c'),m:await L('m')},keep:true});return [...EXERCISES.map(e=>e.id),...TESTS.map((t,i)=>'t'+i)];}""")
    tot = 0
    for k in keys:
        if only and k not in only: continue
        d = g.evaluate("""k=>{const T=/^t\\d+$/.test(k)&&!EXERCISES.some(e=>e.id===k),t=T&&TESTS[+k.slice(1)],s=T?SCT[t.k]:SC[k];S.draw(s,s.th??1,{hi:T?t.m:EXERCISES.find(e=>e.id===k).t,pulse:.6});return cv.toDataURL('image/png');}""", k)
        im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBa').resize((480, 360), Image.LANCZOS).convert('RGBA'); f = f'{W}/img/x/{k}.webp'; im.save(f, quality=78, method=6, alpha_quality=70); tot += os.path.getsize(f)
    print(len(keys), tot // 1024, 'KB'); b.close()
