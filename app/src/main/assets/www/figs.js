/* 3D 동작 화면. 엔진(fig3d.js)과 몸 자료(figdata.js)는 처음 필요할 때 불러온다 */
const sceneOf=k=>k.startsWith('t:')?SCT[k.slice(2)]:SC[k];
const figSrc=k=>`img/x/${k.startsWith('t:')?'t'+TESTS.findIndex(t=>t.k===k.slice(2)):k}.webp`;
const figHi=k=>k.startsWith('t:')?(TESTS.find(t=>t.k===k.slice(2))||{}).m||[]:(EXERCISES.find(e=>e.id===k)||{}).t||[];
const figName=k=>k.startsWith('t:')?k.slice(2):(EXERCISES.find(e=>e.id===k)||{}).k||'';
const thumb=k=>`<img class="pose" src="${figSrc(k)}" width="360" height="270" alt="" loading="lazy" decoding="async">`;
/* 움직이는 3D. steps: 단계 설명을 함께 보여 줄지 */
const FI={play:'<path d="M8 5.5v13l10.500-6.500z" fill="currentColor"/>',pause:'<path d="M8.500 6v12M15.500 6v12"/>',view:'<path d="M20 12a8 8 0 1 1-2.500-5.800M20 4v4.500h-4.500"/>',zoom:'<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500M11 8.500v5M8.500 11h5"/>'};
const fic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${FI[n]}</svg>`;
function fig3(k,{cap=false}={}){const s=sceneOf(k);if(!s)return '';const st=!k.startsWith('t:')&&(EXERCISES.find(e=>e.id===k)||{}).c==='신장',n=s._n||s.ph.length;
 return `<div class="fig3" data-fig="${esc(k)}"><div class="f3v"><img src="${figSrc(k)}" alt="${esc(figName(k))} 동작"><canvas aria-hidden="true"></canvas><div class="f3b"><button data-f="view" aria-label="다른 방향에서 보기">${fic('view')}</button><button data-f="zoom" aria-label="크게 보기" aria-pressed="false">${fic('zoom')}</button></div></div>
 <div class="f3c"><button data-f="play" aria-label="멈춤">${fic('pause')}</button><span>${s.ph.slice(0,n).map((_,i)=>`<button data-f="step" data-i="${i}" aria-label="${i+1}단계 자세">${i+1}</button>`).join('')}</span><p><i class="k1"></i>${k.startsWith('t:')?'살펴보는 곳':st?'당기는 곳':'힘 쓰는 곳'}${(s.ar||[]).length?'<i class="k2"></i>방향':''}</p></div>
 ${cap?`<p class="f3t" aria-live="off">${s.cap[0]}</p>`:''}</div>`;}
/* 단계 설명 목록. 재생에 맞춰 지금 단계가 켜진다 */
const figSteps=k=>{const s=sceneOf(k);return s?`<ol class="steps go" data-steps="${esc(k)}">${s.cap.map((c,i)=>`<li data-i="${i}"><button data-f="cap" data-i="${Math.min(i,(s._n||s.ph.length)-1)}">${c}</button></li>`).join('')}</ol>`:'';};

const F3={on:new Map(),raf:0,ready:null,stage:null,fail:false,cv:null,scale:Math.min(devicePixelRatio||1,2),slow:0};
const jsLoad=u=>new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=j;document.head.append(s);});
const imgLoad=u=>new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=j;i.src=u;});
function figReady(){return F3.ready||(F3.ready=(async()=>{if(typeof Fig==='undefined'){await jsLoad('figdata.js');await jsLoad('fig3d.js');}const [c,m]=await Promise.all([imgLoad('img/c.webp'),imgLoad('img/m.webp')]);F3.img={c,m};figStage();})().catch(()=>{F3.fail=true;}));}
function figStage(){const c=document.createElement('canvas');c.addEventListener('webglcontextlost',e=>{e.preventDefault();F3.stage=null;setTimeout(()=>{try{figStage();}catch{F3.fail=true;}},600);});F3.cv=c;F3.stage=new Fig.Stage(c,{img:F3.img,keep:true});}
/* 시간 -> 자세 위치와 설명 번호 */
function figTime(s,t){const n=s.ph.length,mv=s.fast?.42:1.5,ho=s.fast?.10:1.0,seg=[];for(let i=0;i<n-1;i++)seg.push([i,i,i?ho:ho*.6,i],[i,i+1,mv,i+1]);seg.push([n-1,n-1,s.fast?.10:1.3,n-1]);if(s.loop)seg.push(['L',0,mv,n]);else seg.push([n-1,0,mv*(n>2?1.35:1.15),n]);const tot=seg.reduce((a,x)=>a+x[2],0);t%=tot;for(const [a,b,d,c] of seg){if(t<d){const k=t/d,e=k*k*(3-2*k);return a==='L'?{u:n-1+e,c}:{u:a+(b-a)*e,c};}t-=d;}return {u:0,c:0};}
function figScene(k){const s=sceneOf(k);if(s.loop&&!s._l){s._n=s.ph.length;s.ph=[...s.ph,s.ph[0]];s._l=1;}return s;}
function figMark(o,c){if(o.c===c)return;o.c=c;const s=o.s,p=Math.min(c,s.cap.length-1),st=Math.min(c,o.n-1);o.el.querySelectorAll('[data-f=step]').forEach((b,i)=>b.toggleAttribute('aria-current',c<o.n&&i===st));const t=o.el.querySelector('.f3t');if(t)t.textContent=s.cap[p];document.querySelectorAll('[data-steps]').forEach(l=>{if(l.dataset.steps===o.k)l.querySelectorAll('li').forEach((li,i)=>li.classList.toggle('now',i===p));});}
function figDraw(o,now){const cv=o.cv,r=cv.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return false;const w=Math.round(r.width*F3.scale),h=Math.round(r.height*F3.scale);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;o.dirty=true;}
 let u,c;if(o.play){o.t+=Math.min(.1,(now-o.last)/1000);const s=o.s,x=figTime({ph:s._l?s.ph.slice(0,-1):s.ph,loop:s.loop,fast:s.fast},o.t);u=x.u;c=x.c;}else{const g=o.goal;u=o.u+(g-o.u)*Math.min(1,(now-o.last)/170);if(Math.abs(g-u)<.004)u=g;c=Math.round(g);}
 o.last=now;if(!o.play&&u===o.u&&!o.dirty)return true;o.u=u;o.dirty=false;figMark(o,c);const G=F3.stage;if(!G)return true;if(F3.cv.width!==w||F3.cv.height!==h){F3.cv.width=w;F3.cv.height=h;}
 G.draw(o.s,u,{yaw:o.yaw,pitch:o.pit,zoom:o.zm,hi:o.hi,pulse:.35+.35*Math.sin(now/420)});const x=cv.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(F3.cv,0,0);if(!o.shown){o.shown=true;o.el.classList.add('live');}return true;}
function figLoop(now){F3.raf=0;let any=false;const gap=now-(F3.prev||now);F3.prev=now;for(const [el,o] of F3.on){if(!el.isConnected){F3.on.delete(el);continue;}any=true;try{figDraw(o,now);}catch(e){F3.fail=true;el.classList.remove('live');}}
 if(any&&F3.play!==false){if(gap&&gap<400)F3.slow=F3.slow*.93+gap*.07;/* 느린 기기에서는 해상도를 낮춘다 */if(F3.slow>44&&F3.scale>1){F3.scale=Math.max(1,F3.scale-.5);F3.slow=20;}F3.raf=requestAnimationFrame(figLoop);}}
/* 화면에 있는 3D 자리를 찾아 켠다 */
function figScan(){const els=[...document.querySelectorAll('.fig3')].filter(e=>e.getClientRects().length);if(!els.length){F3.on.clear();return;}
 figReady().then(()=>{if(F3.fail){els.forEach(e=>e.classList.add('still'));return;}for(const el of els){if(F3.on.has(el)||!el.isConnected)continue;const k=el.dataset.fig,s=figScene(k),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;const o={el,k,s,n:s._n||s.ph.length,cv:el.querySelector('canvas'),hi:figHi(k),t:0,u:0,goal:0,play:!calm,yaw:0,pit:0,zm:1,vi:0,last:performance.now(),c:-1,dirty:true};if(calm){o.goal=1;o.u=1;}F3.on.set(el,o);figBtn(o);}
  for(const [el] of F3.on)if(!el.isConnected)F3.on.delete(el);if(!F3.raf&&F3.on.size)F3.raf=requestAnimationFrame(figLoop);});}
function figBtn(o){const b=o.el.querySelector('[data-f=play]');b.innerHTML=fic(o.play?'pause':'play');b.setAttribute('aria-label',o.play?'멈춤':'재생');}
const VIEWS=[[0,0],[75,2],[165,2],[-75,2],[0,48]];
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-f]');if(!b)return;const f=b.dataset.f;let o;if(f==='cap'){const k=b.closest('[data-steps]').dataset.steps;o=[...F3.on.values()].find(x=>x.k===k);}else o=F3.on.get(b.closest('.fig3'));if(!o)return;
 if(f==='play'){o.play=!o.play;if(o.play){o.t=0;}else o.goal=Math.round(o.u);figBtn(o);}
 else if(f==='step'||f==='cap'){o.play=false;if(o.u>o.n-1)o.u=0;o.goal=+b.dataset.i;figBtn(o);if(f==='cap')o.el.scrollIntoView({block:'nearest',behavior:'smooth'});}
 else if(f==='view'){o.vi=(o.vi+1)%VIEWS.length;[o.yaw,o.pit]=VIEWS[o.vi];}
 else if(f==='zoom'){o.zm=o.zm>1?1:1.7;b.setAttribute('aria-pressed',o.zm>1);}
 o.dirty=true;});
/* 손가락으로 돌려 보기. 위아래로 밀면 화면이 스크롤된다 */
let fdrag=null;
document.addEventListener('pointerdown',e=>{const el=e.target.closest?.('.f3v');if(!el||e.target.closest('button'))return;const o=F3.on.get(el.parentNode);if(o){fdrag={o,x:e.clientX,y:e.clientY};}});
document.addEventListener('pointermove',e=>{if(!fdrag)return;const {o}=fdrag;o.yaw-=(e.clientX-fdrag.x)*.55;if(e.pointerType==='mouse')o.pit=Math.max(-20,Math.min(70,o.pit+(e.clientY-fdrag.y)*.4));fdrag.x=e.clientX;fdrag.y=e.clientY;o.dirty=true;});
for(const n of ['pointerup','pointercancel'])document.addEventListener(n,()=>{fdrag=null;});
document.addEventListener('dblclick',e=>{const el=e.target.closest?.('.f3v');const o=el&&F3.on.get(el.parentNode);if(o){o.yaw=o.pit=0;o.vi=0;o.dirty=true;}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(F3.raf);F3.raf=0;}else{for(const o of F3.on.values())o.last=performance.now();if(F3.on.size&&!F3.raf)F3.raf=requestAnimationFrame(figLoop);}});
