/* 3D 사람 엔진. 관절 각도나 손발의 목표점으로 자세를 풀고 WebGL 로 그린다.
   좌표: 미터, y 위, z 앞, x 는 몸의 왼쪽이 +. 각도는 도(degree). */
const Fig=(()=>{
const D2=Math.PI/180,{sin,cos,min,max,abs,hypot,acos,atan2,sqrt}=Math,clamp=(x,a,b)=>x<a?a:x>b?b:x;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return [a[0]/l,a[1]/l,a[2]/l];},mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),dist=(a,b)=>len(sub(a,b));
/* 3x3 행렬, 행 우선 */
const I3=[1,0,0,0,1,0,0,0,1],mm=(a,b)=>{const o=new Array(9);for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c]+a[r*3+1]*b[3+c]+a[r*3+2]*b[6+c];return o;},mv=(m,v)=>[m[0]*v[0]+m[1]*v[1]+m[2]*v[2],m[3]*v[0]+m[4]*v[1]+m[5]*v[2],m[6]*v[0]+m[7]*v[1]+m[8]*v[2]],tr=m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]];
const Rx=a=>{const c=cos(a*D2),s=sin(a*D2);return [1,0,0,0,c,-s,0,s,c];},Ry=a=>{const c=cos(a*D2),s=sin(a*D2);return [c,0,s,0,1,0,-s,0,c];},Rz=a=>{const c=cos(a*D2),s=sin(a*D2);return [c,-s,0,s,c,0,0,0,1];};
const rotAx=(u,a)=>{const c=cos(a*D2),s=sin(a*D2),t=1-c,[x,y,z]=u;return [t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c];};
const minRot=(a,b)=>{const c=cross(a,b),l=len(c),d=dot(a,b);if(l<1e-6)return d>0?I3:rotAx(norm(cross(a,abs(a[0])<.9?[1,0,0]:[0,1,0])),180);return rotAx(mul(c,1/l),atan2(l,d)/D2);};
const perp=(v,a)=>norm(sub(v,mul(a,dot(v,a)))),cols=(a,b,c)=>[a[0],b[0],c[0],a[1],b[1],c[1],a[2],b[2],c[2]],Fr=(a,h)=>{const k=perp(h,a);return cols(k,a,cross(k,a));};
/* a 축 둘레로 u 가 v 까지 도는 각도 */
const twist=(a,u,v)=>{const p=perp(u,a),q=perp(v,a);return atan2(dot(cross(p,q),a),dot(p,q))/D2;};
const toQ=m=>{const t=m[0]+m[4]+m[8];let w,x,y,z,s;if(t>0){s=sqrt(t+1)*2;w=s/4;x=(m[7]-m[5])/s;y=(m[2]-m[6])/s;z=(m[3]-m[1])/s;}else if(m[0]>m[4]&&m[0]>m[8]){s=sqrt(1+m[0]-m[4]-m[8])*2;w=(m[7]-m[5])/s;x=s/4;y=(m[1]+m[3])/s;z=(m[2]+m[6])/s;}else if(m[4]>m[8]){s=sqrt(1+m[4]-m[0]-m[8])*2;w=(m[2]-m[6])/s;x=(m[1]+m[3])/s;y=s/4;z=(m[5]+m[7])/s;}else{s=sqrt(1+m[8]-m[0]-m[4])*2;w=(m[3]-m[1])/s;x=(m[2]+m[6])/s;y=(m[5]+m[7])/s;z=s/4;}return [x,y,z,w];};
const fromQ=([x,y,z,w])=>[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)];
const slerpM=(a,b,t)=>{let p=toQ(a),q=toQ(b);let d=p[0]*q[0]+p[1]*q[1]+p[2]*q[2]+p[3]*q[3];if(d<0){q=q.map(v=>-v);d=-d;}let r;if(d>.9995)r=p.map((v,i)=>v+(q[i]-v)*t);else{const o=acos(d),s=sin(o);r=p.map((v,i)=>(v*sin((1-t)*o)+q[i]*sin(t*o))/s);}const l=hypot(...r);return fromQ(r.map(v=>v/l));};

const B={};FIG_BONES.forEach((n,i)=>B[n]=i);const NB=FIG_BONES.length;
const PAR=FIG_BONES.map(n=>{const s=n.slice(-1),b=n.slice(0,-1);const sp={sp5:'pelvis',sp4:'sp5',sp3:'sp4',sp2:'sp3',sp1:'sp2',nk1:'sp1',nk2:'nk1',nk3:'nk2',head:'nk3'};if(n==='pelvis')return -1;if(sp[n])return B[sp[n]];const p={clav:'sp1',sho:'clav',ua1:'sho',ua2:'ua1',la1:'ua2',la2:'la1',hand:'la2',th1:'hand',th2:'th1',f21:'hand',f22:'f21',f31:'hand',f32:'f31',f41:'hand',f42:'f41',f51:'hand',f52:'f51',ul1:'pelvis',ul2:'ul1',ll1:'ul2',ll2:'ll1',foot:'ll2',toe1:'foot',toes:'foot'}[b];return B[p==='sp1'||p==='pelvis'?p:p+s];});
const un64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer);};

/* ---------- 몸 ---------- */
const bodies={};
function body(k){if(bodies[k])return bodies[k];const d=FIG_DATA[k],J=d.joints,o={k,d,J,off:J.map((p,i)=>PAR[i]<0?p:sub(p,J[PAR[i]])),n:d.n,nf:d.f};
 const q=un64(d.p,Uint16Array);o.pos=new Float32Array(d.n*3);for(let i=0;i<d.n*3;i++)o.pos[i]=d.lo[i%3]+(d.hi[i%3]-d.lo[i%3])*q[i]/65535;o.nor=un64(d.no,Int8Array);o.uv=un64(d.uv,Uint16Array);o.bi=un64(d.bi,Uint8Array);o.bw=un64(d.bw,Uint8Array);o.ao=un64(d.ao,Uint8Array);o.ix=un64(d.ix,Uint16Array);
 o.rest={};for(const s of 'LR'){const g=s==='L'?1:-1,S=J[B['ua1'+s]],E=J[B['la1'+s]],W=J[B['hand'+s]],H=J[B['ul1'+s]],K=J[B['ll1'+s]],A=J[B['foot'+s]],T=J[B['toes'+s]],u=norm(sub(E,S)),f=norm(sub(W,E)),fd=norm(sub(J[B['f31'+s]],W)),ac=sub(J[B['f51'+s]],J[B['f21'+s]]),pn=perp(mul(cross(fd,ac),-g),fd);
  const lu=norm(sub(K,H)),ls=norm(sub(A,K)),tf=norm([T[0]-A[0],0,T[2]-A[2]]),fw=norm([tf[0]*.5,0,1]);
  o.rest[s]={u,f,h:norm(cross(u,f)),L1:dist(S,E),L2:dist(E,W),fd,pn,palm:null,lu,ls,lh:norm(cross(lu,fw)),lh2:norm(cross(ls,fw)),M1:dist(H,K),M2:dist(K,A),tf,ay:A[1],ball:sub([J[B['toe1'+s]][0]*.6+T[0]*.4,0,J[B['toe1'+s]][2]],A)};
  const hl=dist(J[B['f31'+s]],W);o.rest[s].palm=add(mul(fd,hl*.72),mul(pn,.022));o.rest[s].grip=add(mul(fd,hl*1.02),mul(pn,.036));}
 o.hip=J[B.ul1L][1];o.surfC={};return bodies[k]=o;}
/* 살갗 위의 한 점(기본자세 기준). seg: 뼈, t: 다음 관절까지의 비율, dir: 바깥 방향 */
const NEXT={pelvis:'sp5',sp5:'sp4',sp4:'sp3',sp3:'sp2',sp2:'sp1',sp1:'nk1',nk1:'nk2',nk2:'nk3',nk3:'head',clav:'sho',sho:'ua1',ua1:'la1',la1:'hand',hand:'f31',f31:'f32',ul1:'ll1',ll1:'foot',foot:'toes'};
function surf(o,seg,s,t,dir){const key=seg+s+t.toFixed(2)+dir.map(v=>v.toFixed(1));const hit=o.surfC[key];const n=B[seg]===undefined?seg+s:seg,J=o.J;let a=J[B[n]],b=seg==='head'?[0,o.d.top,J[B.head][2]]:J[B[NEXT[seg]+(B[NEXT[seg]]===undefined?s:'')]],c=mix(a,b,t),ax=norm(sub(b,a)),d=norm(dir);if(seg!=='head'&&!/^(sp|pelvis|nk)/.test(seg))d=perp(d,ax);if(hit!==undefined)return {b:B[n],p:add(c,mul(d,hit)),n:d};
 const grp=/^(sp|pelvis|clav|sho)/.test(seg)?i=>i<=5||/^(clav|sho|ul1)/.test(FIG_BONES[i]):seg==='head'||seg.startsWith('nk')?i=>i>=6&&i<=9:i=>FIG_BONES[i].slice(-1)===s&&(({ua1:/^(ua|sho)/,la1:/^la/,hand:/^(hand|f\d1|th1)/,ul1:/^ul/,ll1:/^ll/,foot:/^(foot|toe)/})[seg]||/./).test(FIG_BONES[i]);
 let best=-1,bd=0;const cand=[];for(let i=0;i<o.n;i++){if(!grp(o.bi[i*4]))continue;const v=[o.pos[i*3]-c[0],o.pos[i*3+1]-c[1],o.pos[i*3+2]-c[2]],r=dot(v,d);if(r<0)continue;const off=len(sub(v,mul(d,r)));if(off<.022)cand.push([r,i]);else if(off<.05&&!cand.length&&(best<0||off<bd)){best=i;bd=off;}}
 let r;if(cand.length){r=max(...cand.map(x=>x[0]));}else r=best>=0?dot(sub([o.pos[best*3],o.pos[best*3+1],o.pos[best*3+2]],c),d):.05;
 o.surfC[key]=r;return {b:B[n],p:add(c,mul(d,r)),n:d};}

/* ---------- 자세 풀기 ---------- */
const A0={e:4,p:90,r:0,k:8,pr:0,w:[0,0],g:.25};
function legDirs(L,s,Rp){const g=s==='L'?1:-1,[f,ab,ro]=L.h||[0,0,0],R=mm(mm(Rp,Rx(-f)),mm(Rz(g*ab),Ry(g*ro)));return [mv(R,[0,-1,0]),mv(R,[0,0,1])];}
function at(st,ref){ /* 목표점: [x,y,z] 또는 [부위, 쪽, 비율, 방향, 띄움] */
 if(typeof ref[0]==='number')return {p:ref,n:[0,1,0]};const [seg,s,t,dir,lift=0,w=0]=ref,bi=B[B[seg]===undefined?seg+s:seg],q=surf(st.o,seg,s,t,w?mv(tr(st.R[bi]),norm(dir)):dir),R=st.R[q.b],p=add(st.P[q.b],mv(R,sub(q.p,st.o.J[q.b]))),n=mv(R,q.n);return {p:add(p,mul(n,lift)),n};}
function solve(o,q,ctx){
 const R=new Array(NB),P=new Array(NB),st={o,R,P,err:{}},J=o.J,off=o.off,put=(n,M)=>{const i=B[n],p=PAR[i];R[i]=M;P[i]=p<0?P[i]:add(P[p],mv(R[p],off[i]));return i;};
 const ro=q.o||{},[yw,pt,rl]=ro.r||[0,0,0],Rp=mm(mm(Ry(yw),Rx(pt)),Rz(rl));R[0]=Rp;P[0]=[0,0,0];
 /* 엉덩관절 가운데가 지정한 위치에 오게 */
 const hipMid=mul(add(J[B.ul1L],J[B.ul1R]),.5),hm=mv(Rp,sub(hipMid,J[0]));const pp=ro.p||[0,o.hip,0];P[0]=sub(pp,hm);
 const bend=(M,[f,sd,rt],k)=>mm(M,mm(mm(Ry(rt*k),Rz(-sd*k)),Rx(f*k)));const sp=q.sp||[0,0,0],th=q.th||[0,0,0],nk=q.nk||[0,0,0],hd=q.hd||[0,0,0];
 let M=Rp;for(const n of ['sp5','sp4','sp3']){M=bend(M,sp,1/3);put(n,M);}for(const n of ['sp2','sp1']){M=bend(M,th,.5);put(n,M);}const Rt=M;for(const [n,k] of [['nk1',.3],['nk2',.3],['nk3',.25]]){M=bend(M,nk,k);put(n,M);}M=bend(bend(M,nk,.15),hd,1);put('head',M);if(q.nt)P[B.head]=add(P[B.head],mul(mv(M,[0,1,0]),q.nt));
 /* 다리 */
 for(const s of q.legFirst==='R'?'RL':'LR'){const g=s==='L'?1:-1,L=q['l'+s]||{},r=o.rest[s],H=add(P[0],mv(Rp,off[B['ul1'+s]]));let a,h,as,ftR=null,flat=false;
  if(L.gd||L.to){let A;if(L.gd){const [x,z,yaw=0,lift=0,y=0,roll=0]=L.gd;ftR=mm(mm(Ry(yaw*g),mm(Rx(lift),Rz(roll*g))),minRot(r.tf,[0,0,1]));const F0=mm(Ry(yaw*g),minRot(r.tf,[0,0,1])),base=[x,y+r.ay,z],bl=add(base,mv(F0,r.ball)),pv=lift>=0?bl:base;/* 발뒤꿈치를 들면 앞꿈치가 축 */A=lift>0?sub(bl,mv(ftR,r.ball)):base;st['toe'+s]=lift>0?lift:0;flat=true;}
   else A=at(ctx||st,L.to).p;const pole=L.pole?norm(L.pole):mv(Rp,norm([g*.12,0,1]));let d=sub(A,H),l=len(d);const mx=(r.M1+r.M2)*.9995;if(l>mx){st.err['l'+s]=l-mx;l=mx;}const dn=norm(d),c=clamp((r.M1*r.M1+l*l-r.M2*r.M2)/(2*r.M1*l),-1,1);h=norm(cross(dn,pole));a=mv(rotAx(h,acos(c)/D2),dn);const K=add(H,mul(a,r.M1));as=norm(sub(add(H,mul(dn,l)),K));}
  else{const [d,fw]=legDirs(L,s,Rp);a=d;h=norm(cross(a,fw));as=mv(rotAx(h,-(L.k||0)),a);}
  const R0=mm(minRot(mv(Rp,r.lu),a),Rp),tw=twist(a,mv(R0,r.lh),h);put('ul1'+s,mm(rotAx(a,tw*.45),R0));put('ul2'+s,mm(Fr(a,h),tr(Fr(r.lu,r.lh))));
  /* 관절 위치는 정확히 지정한 방향으로 */P[B['ul2'+s]]=add(H,mv(R[B['ul2'+s]],off[B['ul2'+s]]));P[B['ll1'+s]]=null;const Rs=mm(Fr(as,h),tr(Fr(r.ls,r.lh2)));R[B['ll1'+s]]=Rs;P[B['ll1'+s]]=add(add(H,mul(a,r.M1)),mul(norm(cross(h,a)),-(L.sh||0)));put('ll2'+s,Rs);const A=add(P[B['ll1'+s]],mul(as,r.M2));
  if(!ftR){const up=mul(as,-1),fwd=norm(cross(up,h)),F=cols(cross(up,fwd),up,fwd);if(L.fa){const [y1,p1,r1=0]=L.fa;ftR=mm(mm(mm(Ry(y1),Rx(-p1)),Rz(r1*g)),minRot(r.tf,[0,0,1]));}else ftR=mm(mm(F,mm(mm(Rx(-(L.a||0)),Rz((L.i||0)*g)),Ry((L.ab||0)*g))),minRot(r.tf,[0,0,1]));}
  R[B['foot'+s]]=ftR;P[B['foot'+s]]=L.fs?add(A,mul(norm(cross(mul(as,-1),h)),L.fs)):A;const tb=L.toe||0,lt=st['toe'+s]||0;const Tx=x=>mm(ftR,mm(mm(tr(minRot(r.tf,[0,0,1])),Rx(-x)),minRot(r.tf,[0,0,1])));put('toe1'+s,Tx((L.toe1??tb)+lt));put('toes'+s,Tx((L.toes??tb)+lt));}
 /* 팔 */
 const order=q.armFirst==='R'?'RL':'LR';for(const s of order){const g=s==='L'?1:-1,A=Object.assign({},A0,q['a'+s]),r=o.rest[s],sc=A.sc||[0,0];let a=null,h,af,W=null,hR=null;
  const girdle=()=>{const loc=a?mv(tr(Rt),a):r.u,e=acos(clamp(-loc[1],-1,1))/D2,lift=clamp((e-35)/145,0,1)*26+sc[0],pro=clamp((e-30)/60,0,1)*clamp(loc[2],-1,1)*14+clamp((e-60)/60,0,1)*clamp(-loc[0]*g,0,1)*10+sc[1];put('clav'+s,mm(Rt,mm(Rz(g*lift),Ry(-g*pro))));const Rc=R[B['clav'+s]];put('sho'+s,a?mm(slerpM(I3,minRot(mv(Rc,r.u),a),.3),Rc):Rc);return add(P[B['sho'+s]],mv(R[B['sho'+s]],off[B['ua1'+s]]));};
  let S=girdle();if(A.dn)S=add(S,[0,-A.dn,0]);
  if(A.to){const T=at(ctx||st,A.to);const pn=A.n==='in'?mul(T.n,-1):A.n==='out'?T.n:A.n?norm(A.n):null;if(pn){const fd=perp(A.fd||[0,1,0],pn);hR=mm(cols(fd,pn,cross(fd,pn)),tr(cols(r.fd,r.pn,cross(r.fd,r.pn))));W=sub(T.p,mv(hR,A.hold?r.grip:r.palm));}else W=T.p;
   const pole=A.pole?norm(A.pole):norm(add(mv(Rt,[g*.45,-1,-.55]),[0,0,0]));for(let i=0;i<4;i++){const d=sub(W,S);let l=len(d);const mx=(r.L1+r.L2)*.999;st.err['a'+s]=max(0,l-mx);l=min(l,mx);l=max(l,abs(r.L1-r.L2)+.02);const dn=norm(d),c=clamp((r.L1*r.L1+l*l-r.L2*r.L2)/(2*r.L1*l),-1,1);h=norm(cross(pole,dn));a=mv(rotAx(h,-acos(c)/D2),dn);const E=add(S,mul(a,r.L1));af=norm(sub(add(S,mul(dn,l)),E));S=girdle();}}
  else{const e=A.e*D2,p=A.p*D2;const la=[sin(e)*sin(p)*g,-cos(e),sin(e)*cos(p)];a=mv(Rt,la);const sw=minRot([0,-1,0],la);let fx=mv(sw,[0,0,1]);fx=mv(rotAx(la,A.r*-g),fx);const fw=mv(Rt,fx);h=norm(cross(a,fw));af=mv(rotAx(h,A.k),a);S=girdle();if(A.dn)S=add(S,[0,-A.dn,0]);}
  const R0=mm(minRot(mv(Rt,r.u),a),Rt),full=mm(Fr(a,h),tr(Fr(r.u,r.h))),tw=twist(a,mv(R0,r.h),h);R[B['ua1'+s]]=mm(rotAx(a,tw*.4),R0);P[B['ua1'+s]]=S;R[B['ua2'+s]]=full;P[B['ua2'+s]]=add(S,mul(a,dist(J[B['ua1'+s]],J[B['ua2'+s]])));const E=add(S,mul(a,r.L1)),Rf=mm(Fr(af,h),tr(Fr(r.f,r.h)));W=add(E,mul(af,r.L2));
  if(!hR){let pn=mv(rotAx(af,A.pr*g),mul(h,g)),fd=af;const ax=cross(fd,pn);const F=rotAx(ax,A.w[0]);fd=mv(F,fd);pn=mv(F,pn);const G=rotAx(pn,(A.w[1]||0)*g);fd=mv(G,fd);hR=mm(cols(fd,pn,cross(fd,pn)),tr(cols(r.fd,r.pn,cross(r.fd,r.pn))));}
  const ht=twist(af,mv(Rf,r.pn),mv(mm(minRot(mv(hR,r.fd),af),hR),r.pn));R[B['la1'+s]]=mm(rotAx(af,ht*.18),Rf);P[B['la1'+s]]=E;R[B['la2'+s]]=mm(rotAx(af,ht*.62),Rf);P[B['la2'+s]]=add(E,mul(af,dist(J[B['la1'+s]],J[B['la2'+s]])));R[B['hand'+s]]=hR;P[B['hand'+s]]=W;
  const fg=Array.isArray(A.g)?A.g:[A.g,A.g,A.g,A.g,A.g],axf=cross(r.fd,r.pn);['th','f2','f3','f4','f5'].forEach((f,i)=>{const k=fg[i];if(f==='th'){const ax=norm(add(mul(r.fd,-.75*g),mul(axf,.55)));const M=mm(hR,rotAx(ax,k*42));put(f+'1'+s,M);put(f+'2'+s,mm(M,rotAx(ax,k*38)));}else{const M=mm(hR,rotAx(axf,k*78-6));put(f+'1'+s,M);put(f+'2'+s,mm(M,rotAx(axf,k*98)));}});
 }
 return st;}
/* 두 자세 사이. 숫자는 섞고, 풀이 방식이 다르면 풀린 결과를 섞는다 */
const isNum=v=>typeof v==='number';
function lerpP(a,b,t){if(a===b)return a;if(isNum(a)&&isNum(b))return a+(b-a)*t;if(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length){if(typeof a[0]==='string'&&a[0]!==b[0])return t<.5?a:b;return a.map((v,i)=>lerpP(v,b[i],t));}if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=k in a&&k in b?lerpP(a[k],b[k],t):k in a?a[k]:b[k];return o;}return t<.5?a:b;}
const DEF={o:{p:null,r:[0,0,0]},sp:[0,0,0],th:[0,0,0],nk:[0,0,0],hd:[0,0,0]},LD={h:[0,0,0],k:0,a:0,i:0,ab:0},kind=L=>!L?'fk':L.gd?'gd':L.to?'to':'fk';
function fill(q,o){const r=Object.assign({},DEF,q);r.o=Object.assign({r:[0,0,0]},q.o,{p:q.o&&q.o.p||[0,o.hip,0]});for(const s of 'LR'){const L=q['l'+s]||{};r['l'+s]=kind(L)==='fk'?Object.assign({},LD,L):Object.assign({},L);r['a'+s]=Object.assign({},A0,q['a'+s]);}return r;}
function same(a,b){for(const s of 'LR'){if(kind(a['l'+s])!==kind(b['l'+s])||!!a['a'+s].to!==!!b['a'+s].to)return false;if(!!a['l'+s].fa!==!!b['l'+s].fa)return false;const x=a['a'+s],y=b['a'+s];if(x.to&&(typeof x.to[0]!==typeof y.to[0]||typeof x.to[0]==='string'&&x.to[0]!==y.to[0]||!!x.n!==!!y.n))return false;}return true;}
function blend(o,a,b,t){if(t<=0)return solve(o,a);if(t>=1)return solve(o,b);if(same(a,b))return solve(o,lerpP(a,b,t));const x=solve(o,a),y=solve(o,b),R=new Array(NB),P=new Array(NB);for(let i=0;i<NB;i++){const p=PAR[i];if(p<0){R[i]=slerpM(x.R[i],y.R[i],t);P[i]=mix(x.P[i],y.P[i],t);}else{const la=mm(tr(x.R[p]),x.R[i]),lb=mm(tr(y.R[p]),y.R[i]),oa=mv(tr(x.R[p]),sub(x.P[i],x.P[p])),ob=mv(tr(y.R[p]),sub(y.P[i],y.P[p]));R[i]=mm(R[p],slerpM(la,lb,t));P[i]=add(P[p],mv(R[p],mix(oa,ob,t)));}}return {o,R,P,err:{}};}

/* 치료사: 손이 닿을 곳만 주면 서거나 앉거나 무릎 꿇을 자리를 스스로 잡는다
   e: {h:[[목표, {fd, g, pole}], ...], from: 방위각(도), d: 거리, st:'stand'|'sit'|'kneel', up} */
function place(o,st,e){const T=e.h.map(h=>h?at(st,h[0]):null),ok=T.filter(Boolean);let c=[0,0,0];ok.forEach(t=>c=add(c,mul(t.p,1/ok.length)));const f=(e.from||0)*D2,dir=[sin(f),0,cos(f)];const back=e.d??.40;/* 어깨가 있을 자리 */
 const sy=c[1]+(e.up??.30),J=o.J,trunk=J[B.ua1L][1]-o.hip,yaw=(e.from||0)+180;let hipY=o.hip-.015,mode=e.st||(sy<.98?'kneel':'stand');if(mode==='kneel')hipY=e.hy||.52;if(mode==='sit')hipY=e.hy||.50;
 let up=clamp((sy-hipY)/trunk,.35,1);if(mode==='stand'&&(sy-hipY)/trunk<.55)hipY=max(.70,sy-trunk*.55),up=clamp((sy-hipY)/trunk,.35,1);const lean=e.lean??acos(up)/D2,sh=[c[0]+dir[0]*back,0,c[2]+dir[2]*back],hx=[sh[0]+dir[0]*sin(lean*D2)*trunk,hipY,sh[2]+dir[2]*sin(lean*D2)*trunk];
 if(e.side){const l=[cos(f),0,-sin(f)];hx[0]+=l[0]*e.side;hx[2]+=l[2]*e.side;}
 const q={o:{p:hx,r:[yaw,lean*.62,0]},sp:[lean*.22,0,0],th:[lean*.16,0,0],nk:[clamp(38-lean*.3,8,30),0,0]};const fw=mul(dir,-1),lt=[fw[2],0,-fw[0]];
 const foot=(g,fwd,out)=>[hx[0]+fw[0]*fwd+lt[0]*g*out,hx[2]+fw[2]*fwd+lt[2]*g*out];
 if(mode==='stand'){for(const s of 'LR'){const g=s==='L'?1:-1,p=foot(g,s===(e.lead||'L')?.16:-.12,.12);q['l'+s]={gd:[p[0],p[1],yaw*g+8],pole:add(fw,mul(lt,g*.15))};}}
 else if(mode==='sit'){for(const s of 'LR'){const g=s==='L'?1:-1,p=foot(g,.40,.15);q['l'+s]={gd:[p[0],p[1],yaw*g+8],pole:add(fw,[0,1,0])};}}
 else{q.lR={h:[lean*.55+4,6,0],k:92,a:-50};const p=foot(1,.42,.13);q.lL={gd:[p[0],p[1],yaw+6],pole:add(fw,[0,.6,0])};}
 e.h.forEach((h,i)=>{const s=i?'R':'L';if(!h){q['a'+s]={e:18,p:20,k:35};return;}const [ref,x={}]=h;q['a'+s]=Object.assign({to:ref,n:'in',g:.18,pole:add(mul(lt,(s==='L'?1:-1)*.8),[dir[0]*.4,-.8,dir[2]*.4])},x);});
 const r=solve(o,q,st);r.hands=T;return r;}

/* ---------- 도구 모양 ---------- */
function geo(){return {v:[],i:[]};}
function pushV(g,p,n,c){g.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2]);return g.v.length/9-1;}
/* 모서리를 둥글린 상자 */
function box(g,c,s,col,R=I3,r=.012){const h=s.map(v=>v/2);r=min(r,...h);const f=[[0,1,2],[1,2,0],[2,0,1]];for(const [u,v,w] of f)for(const sg of [1,-1]){const N=3,idx=[];const S=[-1,-1+0,0,1];const us=[-h[u],-h[u]+r,h[u]-r,h[u]],vs=[-h[v],-h[v]+r,h[v]-r,h[v]];for(let a=0;a<4;a++)for(let b=0;b<4;b++){const n=[0,0,0],p=[0,0,0];n[w]=sg;const eu=a===0?-1:a===3?1:0,ev=b===0?-1:b===3?1:0;n[u]=eu*.9;n[v]=ev*.9;const k=(eu?1:0)+(ev?1:0);p[u]=us[a]-eu*r*(.3)*(k?0:0);p[v]=vs[b];p[w]=sg*(h[w]-(k===2?r*.75:k?r*.45:0));if(k===2){p[u]-=eu*r*.25;p[v]-=ev*r*.25;}idx.push(pushV(g,add(c,mv(R,p)),mv(R,norm(n)),col));}for(let a=0;a<N;a++)for(let b=0;b<N;b++){const i=idx[a*4+b],j=idx[(a+1)*4+b],k=idx[(a+1)*4+b+1],l=idx[a*4+b+1];sg>0?g.i.push(i,j,k,i,k,l):g.i.push(i,k,j,i,l,k);}}}
function tube(g,pts,rad,col,seg=10,cap=true){const n=pts.length;let ref=null;const ring=[];for(let i=0;i<n;i++){const d=norm(sub(pts[min(n-1,i+1)],pts[max(0,i-1)]));let u=ref?perp(ref,d):norm(cross(d,abs(d[1])<.9?[0,1,0]:[1,0,0]));ref=u;const v=cross(d,u),r=typeof rad==='function'?rad(i/(n-1)):rad,row=[];for(let k=0;k<seg;k++){const a=k/seg*Math.PI*2,nn=add(mul(u,cos(a)),mul(v,sin(a)));row.push(pushV(g,add(pts[i],mul(nn,r)),nn,col));}ring.push(row);}
 for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=ring[i][k],b=ring[i][(k+1)%seg],c=ring[i+1][k],d=ring[i+1][(k+1)%seg];g.i.push(a,b,d,a,d,c);}
 if(cap)for(const e of [0,n-1]){const d=norm(sub(pts[e],pts[e?e-1:1])),c=pushV(g,pts[e],d,col),row=[];const r=typeof rad==='function'?rad(e/(n-1)):rad;for(let k=0;k<seg;k++){const i=ring[e][k]*9;row.push(pushV(g,[g.v[i],g.v[i+1],g.v[i+2]],d,col));}for(let k=0;k<seg;k++)e?g.i.push(c,row[k],row[(k+1)%seg]):g.i.push(c,row[(k+1)%seg],row[k]);}}
function ball(g,c,r,col,sq=[1,1,1]){const U=20,V=12,b=g.v.length/9;for(let i=0;i<=V;i++)for(let j=0;j<=U;j++){const t=i/V*Math.PI,p=j/U*Math.PI*2,n=[sin(t)*cos(p),cos(t),sin(t)*sin(p)];pushV(g,add(c,[n[0]*r*sq[0],n[1]*r*sq[1],n[2]*r*sq[2]]),n,col);}for(let i=0;i<V;i++)for(let j=0;j<U;j++){const a=b+i*(U+1)+j;g.i.push(a,a+1,a+U+2,a,a+U+2,a+U+1);}}
function cone(g,p,d,r,h,col){d=norm(d);const u=norm(cross(d,abs(d[1])<.9?[0,1,0]:[1,0,0])),v=cross(d,u),N=16,tip=add(p,mul(d,h));for(let k=0;k<N;k++){const a=k/N*6.2832,b=(k+1)/N*6.2832,na=add(mul(u,cos(a)),mul(v,sin(a))),nb=add(mul(u,cos(b)),mul(v,sin(b)));const i=pushV(g,add(p,mul(na,r)),norm(add(na,mul(d,.4))),col),j=pushV(g,add(p,mul(nb,r)),norm(add(nb,mul(d,.4))),col),t=pushV(g,tip,norm(add(na,nb)),col),c=pushV(g,p,mul(d,-1),col),x=pushV(g,add(p,mul(na,r)),mul(d,-1),col),y=pushV(g,add(p,mul(nb,r)),mul(d,-1),col);g.i.push(i,j,t,c,y,x);}}
const C={mat:[.40,.52,.56],pad:[.24,.44,.47],leg:[.55,.52,.54],wood:[.83,.70,.55],wall:[.97,.94,.93],iron:[.22,.20,.24],band:[.86,.32,.47],ball:[.86,.60,.24],foam:[.30,.38,.52],towel:[.93,.90,.86],arrow:[.93,.45,.13],pin:[.10,.62,.66]};
/* 고정 도구: [이름, x, z, 방향(도), 옵션] */
function prop(g,p){const [k,x=0,z=0,yaw=0,o={}]=p,R=Ry(yaw),w=(a,b,c)=>add([x,0,z],mv(R,[a,b,c])),bx=(c,s,col,r)=>box(g,w(...c),s,col,R,r);
 if(k==='mat')box(g,w(0,-.012,0),[o.w||.68,.024,o.l||1.9],C.mat,R,.010);
 else if(k==='table'){const h=o.h||.62,l=o.l||1.95,wd=o.w||.68;bx([0,h-.045,0],[wd,.09,l],C.pad,.03);bx([0,h-.115,0],[wd-.10,.05,l-.12],C.leg);for(const a of [-1,1])for(const b of [-1,1])bx([a*(wd/2-.09),(h-.14)/2,b*(l/2-.18)],[.05,h-.14,.05],C.leg);}
 else if(k==='chair'||k==='stool'){const h=o.h||.44;bx([0,h-.025,0],[.44,.05,.42],k==='stool'?C.pad:C.wood,.02);for(const a of [-1,1])for(const b of [-1,1])bx([a*.18,(h-.05)/2,b*.17],[.035,h-.05,.035],C.leg);if(k==='chair'){for(const a of [-1,1])bx([a*.18,h+.20,-.19],[.032,.44,.030],C.leg);bx([0,h+.34,-.19],[.40,.17,.028],C.wood,.014);}}
 else if(k==='wall')bx([0,o.h?o.h/2:1.05,-.03],[o.w||1.1,o.h||2.1,.06],C.wall,.01);
 else if(k==='door')for(const a of [-1,1])bx([a*(o.g||.5),1.05,-.05],[.10,2.1,.10],C.wood,.01);
 else if(k==='step')bx([0,(o.h||.18)/2,0],[o.w||.6,o.h||.18,o.l||.34],C.wood,.015);
 else if(k==='bench'){const h=o.h||.43;bx([0,h-.04,0],[o.w||.30,.08,o.l||1.15],C.pad,.025);for(const b of [-1,1]){bx([0,(h-.08)/2,b*((o.l||1.15)/2-.16)],[.05,h-.08,.05],C.leg);bx([0,.02,b*((o.l||1.15)/2-.16)],[.34,.04,.05],C.leg);}}
 else if(k==='roller')tube(g,[w(-(o.l||.45)/2,o.y||.075,0),w(-(o.l||.45)/2+.01,o.y||.075,0),w((o.l||.45)/2-.01,o.y||.075,0),w((o.l||.45)/2,o.y||.075,0)],o.r||.075,o.towel?C.towel:C.foam,20);
 else if(k==='block')bx([0,(o.y||0)+(o.h||.1)/2,0],[o.w||.24,o.h||.1,o.l||.15],o.c||C.foam,.012);
 else if(k==='pillow')box(g,w(0,(o.y||0)+(o.h||.08)/2,0),[o.w||.40,o.h||.08,o.l||.26],C.towel,R,.035);
 else if(k==='post')tube(g,[w(0,0,0),w(0,o.h||1.5,0)],.022,C.leg,12);
 else if(k==='ball')ball(g,w(0,o.y||.32,0),o.r||.32,C.ball);
 else if(k==='bar')tube(g,[w(-(o.l||.5),o.y||1,0),w(o.l||.5,o.y||1,0)],o.r||.014,C.iron,10);}
/* 몸을 따라 움직이는 도구 */
const gripPt=(st,s)=>{const r=st.o.rest[s],i=B['hand'+s];return add(st.P[i],mv(st.R[i],r.grip));};
const pt=(st,x)=>x==='gM'?mix(gripPt(st,'L'),gripPt(st,'R'),.5):x==='gL'||x==='gR'?gripPt(st,x[1]):typeof x==='string'?st.P[B[x]]:at(st,x).p;
function dyn(g,st,p){const k=p[0];
 if(k==='band'){const a=pt(st,p[1]),b=pt(st,p[2]),d=dist(a,b);tube(g,[a,mix(a,b,.5),b],clamp(.0085-.003*(d-.4),.004,.009),C.band,8);}
 else if(k==='loop'){/* 두 다리에 두른 고리 밴드 */const [seg,t]=[p[1],p[2]],q=['L','R'].map(s=>{const i=B[seg+s],j=B[NEXT[seg]+s];return mix(st.P[i],st.P[j],t);}),x=norm(sub(q[0],q[1])),ax=norm(sub(st.P[B[NEXT[seg]+'L']],st.P[B[seg+'L']])),y=norm(cross(ax,x)),r=p[3]||.066,P=[];for(let i=0;i<=28;i++){const a=i/28*Math.PI*2,c=cos(a)>=0?q[0]:q[1];P.push(add(c,add(mul(x,cos(a)*r),mul(y,sin(a)*r))));}tube(g,P,.009,C.band,8,false);}
 else if(k==='db'){const s=p[1],i=B['hand'+s],r=st.o.rest[s],c=gripPt(st,s),ax=mv(st.R[i],norm(cross(r.fd,r.pn))),w=p[2]||1;tube(g,[add(c,mul(ax,-.06*w)),add(c,mul(ax,.06*w))],.014,C.iron,10);for(const e of [-1,1])tube(g,[add(c,mul(ax,e*.052*w)),add(c,mul(ax,e*.095*w))],.036*w,C.iron,16);}
 else if(k==='barbell'){const a=pt(st,p[1]),b=pt(st,p[2]),d=norm(sub(b,a)),m=mix(a,b,.5),l=p[3]||.95;tube(g,[add(m,mul(d,-l)),add(m,mul(d,l))],.014,C.iron,10);for(const e of [-1,1])tube(g,[add(m,mul(d,e*(l-.16))),add(m,mul(d,e*(l-.10)))],p[4]||.17,C.iron,24);}
 else if(k==='cable'){const a=pt(st,p[1]),b=pt(st,p[2]);tube(g,[a,b],.005,C.iron,6);}
 else if(k==='bar2'){const a=pt(st,p[1]),b=pt(st,p[2]),d=norm(sub(b,a)),e=p[3]??.10;tube(g,[add(a,mul(d,-e)),add(b,mul(d,e))],p[4]||.014,p[5]?C[p[5]]:C.iron,10);}
 else if(k==='kb'){const a=mix(pt(st,p[1]),pt(st,p[2]),.5),d=[0,-1,0];tube(g,[add(a,[-.045,-.10,0]),add(a,[-.05,-.03,0]),add(a,[-.03,.005,0]),add(a,[.03,.005,0]),add(a,[.05,-.03,0]),add(a,[.045,-.10,0])],.013,C.iron,10);ball(g,add(a,mul(d,.16)),.085,C.iron);}
 else if(k==='sling'){const a=pt(st,p[1]),b=pt(st,p[2]),c=pt(st,p[3]);tube(g,[a,b,c],.012,C.towel,8,false);}
 else if(k==='sph'){ball(g,pt(st,p[1]),p[2]||.04,C[p[3]||'ball']);}}

/* ---------- 장면 ---------- */
/* sc: {who, ph:[자세...], tm:[...], ex, pr, dy, cam:[yaw,pitch], zoom, look, hi, path} */
const ease=t=>t*t*(3-2*t);
function prep(sc){if(sc._)return sc._;const o=body(sc.who||'c'),ph=sc.ph.map(q=>fill(q,o));const n=ph.length;sc._={o,ph,n};return sc._;}
/* u: 0..n-1 (단계 사이 위치) */
function poseAt(sc,u){const {o,ph,n}=prep(sc),i=clamp(Math.floor(u),0,max(0,n-2)),t=clamp(u-i,0,1);const st=n<2?solve(o,ph[0]):blend(o,ph[i],ph[i+1],t);st.u=u;return st;}
function exAt(sc,st,u){if(!sc.ex)return null;const e=Array.isArray(sc.ex)?(()=>{const i=clamp(Math.floor(u),0,sc.ex.length-2),t=u-i;return lerpP(sc.ex[i],sc.ex[min(i+1,sc.ex.length-1)],clamp(t,0,1));})():sc.ex;return place(body(sc.exWho||'m'),st,e);}
const WANT=['head','handL','handR','la1L','la1R','ll1L','ll1R','footL','footR','toesL','toesR','ua1L','ua1R','ul1L','ul1R','sp3','f32L','f32R'];
function points(sc,st,ex){const P=(sc.look||WANT).map(n=>pt(st,n));if(!sc.look){P.push(add(st.P[B.head],mv(st.R[B.head],[0,.21,0])));for(const p of sc.pr||[])if(p[0]!=='wall'&&p[0]!=='mat'&&p[0]!=='door'&&p[0]!=='post'&&(p[4]||{}).fit!==0){const [k,x,z,yaw,o={}]=p,h=o.h||(k==='table'?.62:k==='chair'?.8:k==='bench'?.43:.2);P.push([x,k==='table'?h:0,z],[x,h,z]);if(k==='table')for(const s of [-1,1])P.push(add([x,h-.1,z],mv(Ry(yaw||0),[0,0,s*(o.l||1.95)/2])));}}
 if(ex)for(const s of 'LR'){if(!ex.hands[s==='L'?0:1])continue;P.push(ex.P[B['hand'+s]],mix(ex.P[B['la1'+s]],ex.P[B['hand'+s]],.35));if(sc.exAll)P.push(ex.P[B.head],ex.P[B['foot'+s]]);}return P;}

/* ---------- WebGL ---------- */
const VS=`attribute vec3 p;attribute vec3 n;attribute vec2 uv;attribute vec4 bi;attribute vec4 bw;attribute vec4 av;attribute float hi;uniform vec2 hu;uniform vec4 b[${NB*3}];uniform mat4 vp;uniform mat4 lp;varying vec3 vn;varying vec2 vu;varying vec4 vl;varying vec3 vm;varying vec3 vw;
void main(){vec4 q=vec4(p,1.);vec3 w=vec3(0.);vec3 m=vec3(0.);for(int k=0;k<4;k++){float a=k==0?bw.x:k==1?bw.y:k==2?bw.z:bw.w;if(a>0.){int i=int((k==0?bi.x:k==1?bi.y:k==2?bi.z:bi.w)+.5)*3;vec4 x=b[i],y=b[i+1],z=b[i+2];w+=a*vec3(dot(x,q),dot(y,q),dot(z,q));m+=a*vec3(dot(x.xyz,n),dot(y.xyz,n),dot(z.xyz,n));}}
vn=m;vu=uv;vm=vec3(av.x,hi,av.z*mix(hu.x,hu.y,step(.5,av.w)));vw=w;vl=lp*vec4(w,1.);gl_Position=vp*vec4(w,1.);}`;
const SH=`uniform sampler2D sm;uniform float sr;float un(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shade(vec4 l,float nl){vec3 q=l.xyz/l.w*.5+.5;if(q.x<.01||q.x>.99||q.y<.01||q.y>.99||q.z>1.)return 1.;float bs=mix(.010,.0035,nl),s=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){s+=step(q.z-bs,un(texture2D(sm,q.xy+vec2(float(i),float(j))*sr*1.35)));}return s/9.;}`;
const FS=`precision highp float;varying vec3 vn;varying vec2 vu;varying vec4 vl;varying vec3 vm;varying vec3 vw;uniform sampler2D tx;uniform vec3 L;uniform vec3 E;uniform vec3 hc;uniform float pu;uniform float al;uniform float md;${SH}
void main(){vec4 t=texture2D(tx,vu);if(t.a<.35)discard;if(md>1.5&&vm.z<.06)discard;vec3 N=normalize(vn),V=normalize(E-vw);if(dot(N,V)<0.&&t.a<.99)N=-N;float d=dot(N,L),nl=clamp(d,0.,1.),s=shade(vl,nl)*smoothstep(-.02,.16,d);vec3 c=pow(t.rgb,vec3(2.2));
float w=smoothstep(.22,.62,vm.y);vec3 hh=pow(hc,vec3(2.2));c=mix(c,mix(hh*1.0,hh*(.55+.75*dot(c,vec3(.33))),.35),w*(.62+.34*pu));
vec3 sky=vec3(.60,.63,.70),gr=vec3(.36,.29,.29);vec3 amb=mix(gr,sky,N.y*.5+.5)*(.35+.65*vm.x);float wr=clamp((d+.28)/1.28,0.,1.);vec3 k=vec3(1.18,1.10,1.02)*wr*mix(.30,1.,s);float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);vec3 H=normalize(L+V);float sp=pow(clamp(dot(N,H),0.,1.),26.)*.07*s;
vec3 o=c*(amb+k)+sp+rim*.10*(N.y*.5+.5)+hh*w*(.05+.10*pu);o=pow(clamp(o,0.,1.),vec3(1./2.2));float a=md>1.5?smoothstep(.06,.8,vm.z):md>.5?al:1.;gl_FragColor=vec4(o*a,a);}`;
const PVS=`attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 vp;uniform mat4 lp;varying vec3 vn;varying vec3 vc;varying vec4 vl;varying vec3 vw;void main(){vn=n;vc=c;vw=p;vl=lp*vec4(p,1.);gl_Position=vp*vec4(p,1.);}`;
const PFS=`precision highp float;varying vec3 vn;varying vec3 vc;varying vec4 vl;varying vec3 vw;uniform vec3 L;uniform float al;uniform float un1;${SH}
void main(){vec3 N=normalize(vn);float d=dot(N,L),nl=clamp(d,0.,1.),s=shade(vl,nl);vec3 c=pow(vc,vec3(2.2));vec3 o=un1>.5?c*(.75+.35*(N.y*.5+.5)):c*(mix(vec3(.36,.30,.30),vec3(.58,.60,.66),N.y*.5+.5)+vec3(1.05,1.,.94)*nl*mix(.28,1.,s));o=pow(clamp(o,0.,1.),vec3(1./2.2));gl_FragColor=vec4(o*al,al);}`;
const GVS=`attribute vec2 p;uniform mat4 vp;uniform mat4 lp;uniform vec3 gc;varying vec2 q;varying vec4 vl;void main(){vec3 w=vec3(gc.x+p.x*gc.z,0.,gc.y+p.y*gc.z);q=p;vl=lp*vec4(w,1.);gl_Position=vp*vec4(w,1.);}`;
const GFS=`precision highp float;varying vec2 q;varying vec4 vl;uniform vec4 fc;${SH}
void main(){float r=length(q),f=1.-smoothstep(.45,1.,r),s=1.-shade(vl,1.);vec2 u=vl.xy/vl.w*.5+.5;float a=fc.a*f;float k=s*.30*f;float A=a+k*(1.-a);gl_FragColor=vec4(fc.rgb*a*(1.-k)+vec3(.10,.03,.06)*k,A);}`;
const DVS=VS.replace('varying vec3 vn;varying vec2 vu;varying vec4 vl;varying vec3 vm;varying vec3 vw;','varying vec2 vu;varying float vz;varying float vf;').replace(/vn=m;vu=uv;[\s\S]*$/,'vu=uv;vf=av.z*mix(hu.x,hu.y,step(.5,av.w));gl_Position=lp*vec4(w,1.);vz=gl_Position.z*.5+.5+vp[0][0]*0.+dot(m,m)*0.+hi*0.;}');
const PK=`vec4 pk(float d){vec4 e=fract(d*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);return e;}`;
const DFS=`precision highp float;varying vec2 vu;varying float vz;varying float vf;uniform sampler2D tx;uniform float al;${PK}void main(){if(texture2D(tx,vu).a<.4)discard;if(al<.999&&vf<.5)discard;gl_FragColor=pk(clamp(vz,0.,.9999));}`;
const DPV=`attribute vec3 p;uniform mat4 lp;varying float vz;void main(){gl_Position=lp*vec4(p,1.);vz=gl_Position.z*.5+.5;}`,DPF=`precision highp float;varying float vz;${PK}void main(){gl_FragColor=pk(clamp(vz,0.,.9999));}`;
const m4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
function viewM(e,c,up=[0,1,0]){const z=norm(sub(e,c)),x=norm(cross(up,z)),y=cross(z,x);return {m:new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]),x,y,z};}
function persp(f,a,n,r){const t=1/Math.tan(f*D2/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]);}
function ortho(w,h,n,f){return new Float32Array([1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]);}
class Stage{
 constructor(cv,src){this.cv=cv;const gl=this.gl=cv.getContext('webgl',{antialias:true,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:!!src?.keep});if(!gl||gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)<NB*3+12)throw Error('webgl');this.src=src||{};
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o;},pg=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));p.u={};p.a={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name.replace('[0]','');p.u[n]=gl.getUniformLocation(p,n);}for(let i=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES)-1;i>=0;i--){const n=gl.getActiveAttrib(p,i).name;p.a[n]=gl.getAttribLocation(p,n);}return p;};
  this.pB=pg(VS,FS);this.pP=pg(PVS,PFS);this.pG=pg(GVS,GFS);this.dB=pg(DVS,DFS);this.dP=pg(DPV,DPF);this.on=new Set();
  this.SR=1024;this.fb=gl.createFramebuffer();this.st=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.st);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,this.SR,this.SR,0,gl.RGBA,gl.UNSIGNED_BYTE,null);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rb);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,this.SR,this.SR);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.st,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  this.gb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.gb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);this.pv=gl.createBuffer();this.pi=gl.createBuffer();this.av=gl.createBuffer();this.ai=gl.createBuffer();this.M={};this.floor=[.5,.5,.5,0];}
 use(p){const gl=this.gl;gl.useProgram(p);const want=new Set(Object.values(p.a));for(const i of this.on)if(!want.has(i))gl.disableVertexAttribArray(i);for(const i of want)gl.enableVertexAttribArray(i);this.on=want;}
 mesh(k,img){if(this.M[k])return this.M[k];const gl=this.gl,o=body(k),mk=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b;},m={o,p:mk(o.pos),n:mk((()=>{const a=new Int8Array(o.n*4);for(let i=0;i<o.n;i++)for(let j=0;j<3;j++)a[i*4+j]=o.nor[i*3+j];return a;})()),uv:mk(o.uv),bi:mk(o.bi),bw:mk(o.bw),ao:mk((()=>{const a=new Uint8Array(o.n*4),f=k==='m';for(let i=0;i<o.n;i++){a[i*4]=o.ao[i];let v=0;for(let j=0;j<4;j++)if(/^(hand|th|f\d|la|ua)/.test(FIG_BONES[o.bi[i*4+j]]))v+=o.bw[i*4+j];/* 손목에서 멀어질수록 옅게 */const wj=o.J[B[o.pos[i*3]<0?'handR':'handL']],q=hypot(o.pos[i*3]-wj[0],o.pos[i*3+1]-wj[1],o.pos[i*3+2]-wj[2]);a[i*4+2]=f?v*(1-clamp((q-.13)/.30,0,1)):255;a[i*4+3]=o.pos[i*3]<0?255:0;}return a;})()),hb:gl.createBuffer(),ix:mk(o.ix,gl.ELEMENT_ARRAY_BUFFER),tx:gl.createTexture(),hk:null};
  gl.bindTexture(gl.TEXTURE_2D,m.tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return this.M[k]=m;}
 glow(m,ids,side){const key=ids.join()+side;if(m.hk===key)return;m.hk=key;const gl=this.gl,a=new Uint8Array(m.o.n);if(m.o.k==='c')for(const id of ids){const e=FIG_MUS[id];if(!e)continue;const q=un64(e[0],Uint16Array),w=un64(e[1],Uint8Array);let i=0;for(let j=0;j<q.length;j++){i+=q[j];const x=m.o.pos[i*3];if(side==='L'&&x<-.012||side==='R'&&x>.012)continue;a[i]=max(a[i],w[j]);}}gl.bindBuffer(gl.ARRAY_BUFFER,m.hb);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);}
 mats(st){const a=new Float32Array(NB*12),J=st.o.J;for(let i=0;i<NB;i++){const R=st.R[i],t=sub(st.P[i],mv(R,J[i]));a.set([R[0],R[1],R[2],t[0],R[3],R[4],R[5],t[1],R[6],R[7],R[8],t[2]],i*12);}return a;}
 drawBody(pr,m,mt){const gl=this.gl,A=pr.a,vb=(b,l,n,t,z,s=0,o=0)=>{if(l===undefined)return;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.vertexAttribPointer(l,n,t,z,s,o);};vb(m.p,A.p,3,gl.FLOAT,false);vb(m.n,A.n,3,gl.BYTE,true,4);vb(m.uv,A.uv,2,gl.UNSIGNED_SHORT,true);vb(m.bi,A.bi,4,gl.UNSIGNED_BYTE,false);vb(m.bw,A.bw,4,gl.UNSIGNED_BYTE,true);vb(m.ao,A.av,4,gl.UNSIGNED_BYTE,true);vb(m.hb,A.hi,1,gl.UNSIGNED_BYTE,true);gl.uniform4fv(pr.u.b,mt);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.tx);gl.uniform1i(pr.u.tx,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ix);gl.drawElements(gl.TRIANGLES,m.o.nf*3,gl.UNSIGNED_SHORT,0);}
 up(vb,ib,g){const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.v),gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(g.i),gl.DYNAMIC_DRAW);return g.i.length;}
 drawP(pr,vb,ib,n){if(!n)return;const gl=this.gl,A=pr.a;gl.bindBuffer(gl.ARRAY_BUFFER,vb);for(const [k,o] of [['p',0],['n',12],['c',24]])if(A[k]!==undefined)gl.vertexAttribPointer(A[k],3,gl.FLOAT,false,36,o);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);}
 /* 화면에 맞출 범위 */
 frame(sc,yaw,pitch,ar){const key=[yaw,pitch,ar].join();if(sc._f&&sc._fk===key)return sc._f;const n=sc.ph.length,cy=cos(yaw*D2),sy=sin(yaw*D2),cp=cos(pitch*D2),sp=sin(pitch*D2),z=[sy*cp,sp,cy*cp],x=[cy,0,-sy],y=cross(z,x);let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let u=0;u<=n-1+1e-6;u+=n<2?1:.5){const st=poseAt(sc,u);for(const p of points(sc,st,exAt(sc,st,u))){[x,y,z].forEach((d,i)=>{const v=dot(p,d);a[i]=min(a[i],v);b[i]=max(b[i],v);});}}
  const pad=sc.pad??(sc.look?.10:.13);const w=b[0]-a[0]+pad*2,h=b[1]-a[1]+pad*2,H=max(h,w/ar)/(sc.zoom||1),c=add(add(mul(x,(a[0]+b[0])/2+(sc.shift?.[0]||0)),mul(y,(a[1]+b[1])/2+(sc.shift?.[1]||0))),mul(z,(a[2]+b[2])/2));sc._fk=key;return sc._f={H,c};}
 draw(sc,u,{yaw=0,pitch=0,zoom=1,hc=[.86,.13,.22],hi=[],pulse=.6,arrow=true,bare=false}={}){const gl=this.gl,W=this.cv.width,H=this.cv.height,c0=sc.cam||[25,8],st=poseAt(sc,u),ex=bare?null:exAt(sc,st,u);
  const y0=c0[0],fr=this.frame(sc,y0,c0[1]||8,W/H),ya=(y0+yaw)*D2,pa=clamp((c0[1]||8)+pitch,-4,80)*D2,F=22,dst=fr.H/zoom/2/Math.tan(F*D2/2)+.35,e=add(fr.c,mul([sin(ya)*cos(pa),sin(pa),cos(ya)*cos(pa)],dst));const V=viewM(e,fr.c),vp=m4(persp(F,W/H,max(.05,dst-3.5),dst+5),V.m);
  const la=(y0-38)*D2,L=norm([sin(la)*.42,.93,cos(la)*.42]),lc=[st.P[0][0],.6,st.P[0][2]],lv=viewM(add(lc,mul(L,4)),lc,[0,0,1]),lp=m4(ortho(1.55,1.55,1.5,6.5),lv.m);
  const imgs=this.src.img||{},m=this.mesh(sc.who||'c',imgs[sc.who||'c']);this.glow(m,hi,sc.side||'');const mt=this.mats(st);let m2,mt2;if(ex){m2=this.mesh(sc.exWho||'m',imgs[sc.exWho||'m']);this.glow(m2,[],'');mt2=this.mats(ex);}
  const g=geo();for(const p of sc.pr||[])prop(g,p);for(const p of sc.dy||[])dyn(g,st,p);const np=this.up(this.pv,this.pi,g);
  const ag=geo();if(arrow)this.arrows(ag,sc,st,u,clamp(fr.H/1.5,.42,1.1));const na=this.up(this.av,this.ai,ag);
  gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.viewport(0,0,this.SR,this.SR);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const hu=ex?[ex.hands[0]?1:0,ex.hands[1]?1:0]:[1,1];
  this.use(this.dB);gl.uniformMatrix4fv(this.dB.u.lp,false,lp);gl.uniformMatrix4fv(this.dB.u.vp,false,vp);gl.uniform1f(this.dB.u.al,1);gl.uniform2f(this.dB.u.hu,1,1);this.drawBody(this.dB,m,mt);if(ex){gl.uniform1f(this.dB.u.al,.3);gl.uniform2fv(this.dB.u.hu,hu);this.drawBody(this.dB,m2,mt2);}
  if(np){this.use(this.dP);gl.uniformMatrix4fv(this.dP.u.lp,false,lp);this.drawP(this.dP,this.pv,this.pi,np);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.st);const com=p=>{this.use(p);gl.uniformMatrix4fv(p.u.vp,false,vp);gl.uniformMatrix4fv(p.u.lp,false,lp);gl.uniform1i(p.u.sm,1);gl.uniform1f(p.u.sr,1/this.SR);if(p.u.L)gl.uniform3fv(p.u.L,L);if(p.u.E)gl.uniform3fv(p.u.E,e);};
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  com(this.pG);gl.uniform3f(this.pG.u.gc,lc[0],lc[2],1.9);gl.uniform4fv(this.pG.u.fc,this.floor);gl.bindBuffer(gl.ARRAY_BUFFER,this.gb);gl.vertexAttribPointer(this.pG.a.p,2,gl.FLOAT,false,0,0);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,6);gl.depthMask(true);
  const props=()=>{if(np){com(this.pP);gl.uniform1f(this.pP.u.al,1);gl.uniform1f(this.pP.u.un1,0);this.drawP(this.pP,this.pv,this.pi,np);}},bodyU=(md,al)=>{com(this.pB);gl.uniform3fv(this.pB.u.hc,hc);gl.uniform1f(this.pB.u.pu,pulse);gl.uniform1f(this.pB.u.al,al);gl.uniform1f(this.pB.u.md,md);gl.uniform2fv(this.pB.u.hu,md?hu:[1,1]);};
  props();
  if(ex){/* 치료사 몸은 환자 뒤에 옅게, 손과 앞팔만 환자 위에 또렷하게 */bodyU(1,sc.exA??.32);gl.colorMask(false,false,false,false);this.drawBody(this.pB,m2,mt2);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);this.drawBody(this.pB,m2,mt2);gl.depthFunc(gl.LESS);gl.clear(gl.DEPTH_BUFFER_BIT);gl.colorMask(false,false,false,false);props();gl.colorMask(true,true,true,true);}
  bodyU(0,1);this.drawBody(this.pB,m,mt);
  if(ex){bodyU(2,1);gl.colorMask(false,false,false,false);this.drawBody(this.pB,m2,mt2);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);this.drawBody(this.pB,m2,mt2);gl.depthFunc(gl.LESS);}
  if(na){com(this.pP);gl.uniform1f(this.pP.u.un1,1);gl.disable(gl.DEPTH_TEST);gl.uniform1f(this.pP.u.al,.28);this.drawP(this.pP,this.av,this.ai,na);gl.enable(gl.DEPTH_TEST);gl.uniform1f(this.pP.u.al,1);this.drawP(this.pP,this.av,this.ai,na);}
  this.last={st,ex,vp};return this.last;}
 /* 움직임 화살표: 지정한 부위가 지나가는 길을 몸 바깥으로 살짝 띄워 그린다. ar: [[부위, 띄움벡터, 시작u, 끝u] | ['push', 부위, 방향, 길이]] */
 arrows(g,sc,st,u,z=1){for(const a of sc.ar||[]){if(a[0]==='push'){const p=pt(st,a[1]),d=norm(a[2]),l=(a[3]||.16)*(.45+.55*z),q=add(p,mul(d,a[4]??.03));/* 누르는 방향 */const s=a[5]?add(q,mul(d,0)):sub(p,mul(d,l+(a[4]??.03))),hd=.055*(.35+.65*z),e=add(s,mul(d,l-hd));tube(g,[s,mix(s,e,.5),e],.0098*z,C.arrow,10);cone(g,e,d,.027*z,hd,C.arrow);continue;}
  const [w,of,u0=0,u1=1]=a,P=[],N=16;if(sc._a===undefined)sc._a={};const k=JSON.stringify(a);let Q=sc._a[k];if(!Q){Q=[];for(let i=0;i<=N;i++){const s=poseAt(sc,u0+(u1-u0)*i/N);Q.push(add(pt(s,w),of||[0,0,0]));}sc._a[k]=Q;}let L=0;for(let i=1;i<Q.length;i++)L+=dist(Q[i],Q[i-1]);if(L<.012)continue;const ml=.15*z;if(L<ml){/* 짧은 움직임은 곧은 화살표로 늘려 보인다 */const d=norm(sub(Q[N],Q[0])),s=add(Q[N],mul(d,-ml*.8));Q=Q.map((_,i)=>add(s,mul(d,ml*i/N)));L=ml;}const r=clamp(L*.03,.0065,.011)*z,hd=r*5,pts=[];let acc=0;for(let i=0;i<Q.length;i++){if(i)acc+=dist(Q[i],Q[i-1]);if(acc<L-hd*.9)pts.push(Q[i]);}if(pts.length<2)pts.push(mix(Q[0],Q[N],.4));tube(g,pts,t=>r*(.45+.55*min(1,t*3)),C.arrow,10);const e=pts[pts.length-1];cone(g,e,sub(Q[N],e),r*2.7,max(hd,dist(Q[N],e)),C.arrow);}}
}
return {Stage,body,solve,poseAt,exAt,pt,at,surf,B,prep,blend,fill,place,points,bones:FIG_BONES,v:{add,sub,mul,norm,dist,mix,cross,dot}};
})();
