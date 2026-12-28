import json,struct,gzip,numpy as np,cv2,ctypes,os
from pk import raw,A
from paths import TARGETS as MP, raster
C=raster();P=lambda a:a.ctypes.data_as(ctypes.c_void_p)
def load(n):
    b=raw(n);L=struct.unpack('<I',b[4:8])[0];J=json.loads(b[8:8+L]);o=8+L;T={'Uint32Array':np.uint32,'Float32Array':np.float32,'Uint8Array':np.uint8}
    return J['meta'],{a['name']:np.frombuffer(b,T[a['type']],a['length'],o+a['offset']) for a in J['arrays']}
BM,B=load('base');BP=B['positions'].reshape(-1,3).astype(np.float64)
def target(n,V,w):
    for l in gzip.open(MP+n+'.target.gz','rt'):
        if l[0]=='#' or not l.strip():continue
        i,x,y,z=l.split();V[int(i)]+=w*np.array([float(x),float(y),float(z)])
def body(g,mix,ideal=.5,extra=(),race=(1,0)):
    V=BP.copy()
    for r,k in zip(('asian','caucasian'),race):
        if k:target(f'macrodetails/{r}-{g}-young',V,k)
    for (m,w),k in mix.items():
        target(f'macrodetails/universal-{g}-young-{m}muscle-{w}weight',V,k)
        if ideal:target(f'macrodetails/proportions/{g}-young-{m}muscle-{w}weight-idealproportions',V,k*ideal)
    for n,k in extra:target(n,V,k)
    return V
def fit(n,V):
    m,a=load('proxies/'+n);s=m['scale'];sc=np.array([abs(V[s[k][0],k]-V[s[k][1],k])/s[k][2] for k in range(3)]);r=a['refs'].reshape(-1,3);w=a['weights'].reshape(-1,3)
    return np.einsum('ij,ijk->ik',w,V[r])+a['offsets'].reshape(-1,3)*sc,a,r,w
def tris(a):
    """삼각형: 정점 번호와 uv 번호"""
    fv,fu=a['faceVerts'],a['faceUVs'];sz=a.get('faceSizes');T=[];U=[]
    if sz is None:q=fv.reshape(-1,4);u=fu.reshape(-1,4);bad=q[:,2]==q[:,3];return np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]).astype(np.int64),np.concatenate([u[:,[0,1,2]],u[:,[0,2,3]]]).astype(np.int64)
    if len(fv)==4*len(sz):
        q=fv.reshape(-1,4);u=fu.reshape(-1,4);k=sz==4;return np.concatenate([q[:,[0,1,2]],q[k][:,[0,2,3]]]).astype(np.int64),np.concatenate([u[:,[0,1,2]],u[k][:,[0,2,3]]]).astype(np.int64)
    i=0
    for s in sz:
        for k in range(1,s-1):T.append((fv[i],fv[i+k],fv[i+k+1]));U.append((fu[i],fu[i+k],fu[i+k+1]))
        i+=s
    return np.array(T,np.int64),np.array(U,np.int64)
def normals(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
    for k in range(3):np.add.at(N,F[:,k],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
def tex(n):
    im=cv2.imread(A+'textures/'+n,cv2.IMREAD_UNCHANGED);im=im if im.ndim==3 else np.repeat(im[...,None],3,2);return im
def show(parts,out,W=700,H=1500,box=(-5.2,-8.7,5.2,8.9),yaw=0):
    """parts: [(V,F,uvs,FU,texture|color)]"""
    c,s=np.cos(yaw),np.sin(yaw);R=np.array([[c,0,-s],[0,1,0],[s,0,c]]);S=min(W/(box[2]-box[0]),H/(box[3]-box[1]));img=np.full((H,W,3),40,np.float32);Z=np.full((H,W),-1e9,np.float32)
    for V,F,uv,FU,tx in parts:
        v=V@R.T;p=np.stack([(v[:,0]-(box[0]+box[2])/2)*S+W/2,H/2-(v[:,1]-(box[1]+box[3])/2)*S,v[:,2]*S],1).astype(np.float32);N=normals(v,F)
        order=[F] if isinstance(tx,tuple) or tx.shape[2]==3 else [F[i:i+1] for i in ()] or [F]
        zb=np.full((H,W),-1e9,np.float32);tb=np.full((H,W),-1,np.int32);bb=np.zeros((H,W,2),np.float32);f=np.ascontiguousarray(F.astype(np.int32));p=np.ascontiguousarray(p);C.raster(P(p),P(f),len(f),W,H,P(zb),P(tb),P(bb),0)
        h=(tb>=0)&(zb>Z);t=tb[h];w1,w2=bb[h][:,0:1],bb[h][:,1:2];w0=1-w1-w2;n=N[F[t,0]]*w0+N[F[t,1]]*w1+N[F[t,2]]*w2;n/=np.linalg.norm(n,axis=1,keepdims=True);L=np.array([-.4,.6,.7]);L/=np.linalg.norm(L);d=.45+.6*np.clip(n@L,-.2,1)[:,None]
        if isinstance(tx,tuple):c_=np.ones((len(t),1))*np.array(tx);al=np.ones(len(t))
        else:
            q=uv[FU[t,0]]*w0+uv[FU[t,1]]*w1+uv[FU[t,2]]*w2;h_,w_=tx.shape[:2];m=cv2.remap(tx,(q[:,0]*w_).astype(np.float32).reshape(1,-1)[:, :32000] if 0 else (q[:,0]*w_).astype(np.float32)[None].reshape(-1,1)[:32000] if 0 else np.zeros((1,1),np.float32),np.zeros((1,1),np.float32),0) if 0 else tx[np.clip(((1-q[:,1])*h_).astype(int),0,h_-1),np.clip((q[:,0]*w_).astype(int),0,w_-1)];c_=m[:,:3].astype(float);al=m[:,3]/255. if m.shape[1]>3 else np.ones(len(t))
        k=al>.35;y,x=np.nonzero(h);img[y[k],x[k]]=(c_*d)[k];Z[y[k],x[k]]=zb[h][k]
    cv2.imwrite(out,np.clip(img,0,255).astype(np.uint8))
