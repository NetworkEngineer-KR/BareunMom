import gzip, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from paths import ARA as A
def raw(n): return gzip.decompress(open(A+n+'.pack','rb').read())
if __name__=='__main__':
    for n in sys.argv[1:]:
        b=raw(n); print(n,len(b),b[:48].hex()); i=b.find(b'{'); print(i,b[max(0,i-8):i].hex(),b[i:i+1500])
