"""MakeHuman(CC0) 머리를 스캔 머리뼈 위치에 맞춰 얹는다"""
import os, sys; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../human'))
import numpy as np, cv2
from human import *
import groom
def head(fit_to):
    """fit_to: (턱끝 y, 정수리 y, 머리뼈 폭, 앞뒤 가운데 z), BodyParts3D 좌표. [(V,F,uv,FU,tex,N)]"""
    V=groom.man()
    FB,UB=tris(B);uv=B['uvs'].reshape(-1,2);J=BM['joints'];c=V[J['head____head']].mean(0);f=np.unique(FB);top=V[f][:,1].max();
    # 턱끝과 정수리를 머리뼈에 맞춘다. fit_to: (턱끝 y, 정수리 y, 머리뼈 폭, 앞뒤 가운데 z)
    ch,tp,wd,zc=fit_to;j=V[J['jaw____tail']].mean(0);hv=V[f];hv=hv[hv[:,1]>j[1]];s=(tp-ch)/(top-j[1]);sx=min(s*1.02,wd/np.ptp(hv[(hv[:,1]>j[1]+1.1)&(hv[:,2]<c[2]-.1)][:,0]));zm=(hv[:,2].min()+hv[:,2].max())/2;T=lambda v:(v-[0,j[1],zm])*[sx,s,s]+[0,ch,zc];hd=T(V)[:,1]>ch-.09;k=hd[FB].all(1)
    N=normals(V,FB);n2=lambda n:(lambda q:q/np.linalg.norm(q,axis=1,keepdims=True))(n/[sx,s,s]);out=[(T(V),FB[k],uv,UB[k],groom.paint(V).astype(np.float32),n2(N))]
    v,a,r,w=fit('eyes_low-poly',V);fc,u=tris(a);out.append((T(v),fc,a['uvs'].reshape(-1,2),u,groom.eyetex().astype(np.float32),None))
    v,F,uh,nh,_=groom.hair(V,7);st=groom.strandtex(1024).astype(np.float32);q=np.arange(len(F))//12;out+=[(T(v),F[q%14==i],uh,F[q%14==i],st,n2(nh)) for i in range(14)];return out   # 가닥이 겹쳐 비치도록 나눠 그린다
