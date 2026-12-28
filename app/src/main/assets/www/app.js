/* 화면과 상태. 주소의 # 뒤 값으로 화면을 고른다: #map #assess #tech #ex #prog #m-근육 #t-테크닉 #e-운동 #p-프로그램 */
const $=(s,r=document)=>r.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const N=window.GyeolNative||null;
const CD=id=>CONDS.find(c=>c.id===id);
const M=id=>MUSCLES.find(m=>m.id===id),T=id=>TECHS.find(t=>t.id===id),E=id=>EXERCISES.find(e=>e.id===id),RN=id=>(REGIONS.find(r=>r[0]===id)||[])[1]||'';
const IC={coach:'<path d="M4 5h16v11H11l-4.500 4v-4H4z"/><path d="M8.500 9h7M8.500 12h4.500"/>',cond:'<path d="M3 12h4l2.500-6 5 12 2.500-6h4"/>',map:'<circle cx="12" cy="4.5" r="2.5"/><path d="M5 9.5c4 1.6 10 1.6 14 0M9 10.4V15l-1.5 6.5M15 10.4V15l1.5 6.5M9 15h6"/>',assess:'<path d="M9 4H6v17h12V4h-3M9 2.5h6v4H9zM9 13l2 2 4-4.5"/>',tech:'<path d="M8 13V5.5a1.7 1.7 0 0 1 3.4 0V11m0-1V4a1.7 1.7 0 0 1 3.4 0v7m0-4.500a1.700 1.700 0 0 1 3.400 0V15c0 4-2.500 6.500-6 6.500-3 0-4.500-1.500-6-4.500l-2-4c-.7-1.600 1.600-2.600 2.600-1.200L8 13"/>',ex:'<path d="M3 9v6M6.500 6.500v11M17.500 6.500v11M21 9v6M6.500 12h11"/>',prog:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',go:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',find:'<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',set:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',star:'<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
const ic=(n,s='')=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true" ${s}>${IC[n]}</svg>`;

/* ---- 저장 ---- */
const KEY='gyeol.v1';
const num=(v,d,a,b)=>{v=Math.round(+v);return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;};
const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';
/* 저장본과 가져온 파일을 같은 규칙으로 정리한다 */
function clean(d){d=d&&typeof d==='object'?d:{};
 const arr=v=>Array.isArray(v)?v:[];
 return {ok:!!d.ok,role:['client','trainer','pt'].includes(d.role)?d.role:'',theme:['auto','light','dark'].includes(d.theme)?d.theme:'auto',fav:arr(d.fav).filter(M),plan:cleanPlan(d.plan),
  notes:Object.fromEntries(Object.entries(d.notes&&typeof d.notes==='object'?d.notes:{}).filter(([k])=>M(k)).map(([k,v])=>[k,str(v,4000)])),
  programs:arr(d.programs).filter(p=>p&&typeof p==='object').map(p=>({id:/^[a-z0-9]{4,20}$/.test(p.id)?p.id:uid(),name:str(p.name,60)||'이름 없음',goal:GOALS[p.goal]?p.goal:'endure',memo:str(p.memo,4000),made:num(p.made,Date.now(),0,9e15),
   items:arr(p.items).filter(i=>i&&(i.t==='e'?E(i.id):T(i.id))).map(i=>({t:i.t==='e'?'e':'t',id:i.id,m:M(i.m)?i.m:undefined,s:num(i.s,3,1,20),r:num(i.r,10,1,200),h:num(i.h,0,0,900),q:num(i.q,45,0,900)})),
   logs:arr(p.logs).filter(l=>l&&typeof l==='object').map(l=>({at:num(l.at,Date.now(),0,9e15),pain:num(l.pain,0,0,10),note:str(l.note,1000)}))}))};}
function uid(){return Date.now().toString(36)+Math.floor(Math.random()*1e6).toString(36);}
let S;try{S=clean(JSON.parse(localStorage.getItem(KEY)));}catch{S=clean({});}
let saveBad=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch{if(!saveBad)toast('저장 공간에 접근할 수 없어 이 기록은 앱을 닫으면 사라집니다.');saveBad=true;}}
/* 미리보기 새 버전으로 바뀌어도 입력을 지킨다 */
try{window.claude?.hot?.snapshot?.(()=>({S}));if(window.claude?.hot?.data?.S)S=clean(window.claude.hot.data.S);}catch{}

const U={cq:'',co:null,cs:3,pd:'',mv:null,names:false,pickSide:1,again:false,plate:'frontsup',reg:'',pick:'',mt:'a',exr:'',exc:'',ar:'neck',asec:'flag',et:'h',ct:'f',cr:'',open:'',q:'',tc:''};
function theme(){const d=S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);document.documentElement.dataset.theme=d?'dark':'light';bars();}
function bars(){if(!N?.bars)return;const r=location.hash.slice(1),run=!!$('.run'),c=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim(),dark=document.documentElement.dataset.theme==='dark',plate=run||!r||r==='map'||r.startsWith('m-')||r.startsWith('c-');
 N.bars(plate?c('--plate'):r.startsWith('e-')?c('--soft'):c('--bg'),run?c('--plate'):c('--bg'),plate||dark,run||dark);}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);

let toastT;function toast(t){$('.toast')?.remove();const d=document.createElement('div');d.className='toast';d.setAttribute('role','status');d.textContent=t;$('#app').append(d);clearTimeout(toastT);toastT=setTimeout(()=>d.remove(),2800);}
/* 고객 모드: 어려운 용어를 쉬운 말로 바꾸고 조사를 맞춘다 */
const EASY=[['과신전됩니다','너무 많이 펴집니다'],['반복되면 신경근 선별을 합니다','반복되면 진료를 받아 보세요'],['봉쇄관절을 평가합니다','담당자에게 알려 주세요'],['계속되면 흉곽출구증후군을 확인합니다','계속되면 진료를 받아 보세요'],['반복되면 요추도 평가합니다','반복되면 담당자에게 알려 주세요'],['스트랩 위치를 바꾸고 신경 평가를 합니다','스트랩 위치를 바꾸고 담당자에게 알려 주세요'],['무릎을 더 굽히고 신경 검사를 합니다','무릎을 더 굽히고 담당자에게 알려 주세요'],['중단하고 SLR 검사로 확인합니다','멈추고 담당자에게 알려 주세요'],['바로 멈추고 다른 방향을 평가합니다','바로 멈추고 담당자에게 알려 주세요'],['이 방향이 맞지 않습니다(말초화)','이 방향의 움직임이 지금은 맞지 않습니다'],['외반 부하','무릎이 안으로 꺾이는 힘'],['슬개대퇴 압력','무릎뼈에 걸리는 압력'],['배측굴곡에서','발목을 젖힐 때'],['대퇴가 안으로 돌아','허벅지가 안으로 돌아'],['굴곡 또는 신전에 민감한 신경 증상입니다','굽히거나 젖히는 방향에 신경이 예민합니다'],['견봉쇄골관절','어깨 꼭대기 관절'],['견봉','어깨 끝 뼈'],['후관절','척추 뒤 관절'],['극하근 연관통이거나 골두가','어깨 뒤 근육에서 퍼진 통증이거나 팔뼈 머리가'],['골두','팔뼈 머리'],['좌골결절','앉을 때 닿는 뼈'],['대전자','골반 옆 튀어나온 뼈'],['관골구','골반 홈'],['거골','발목뼈'],['유양돌기','귀 뒤 뼈'],['주두','팔꿈치 뒤 뼈'],['부착부','붙는 곳'],['등척성 강화','버티기 운동'],['관절낭','관절을 싼 막'],['회전근개','어깨 속근육(회전근개)'],['상완신경총','팔로 가는 신경 다발'],['정중신경','손으로 가는 신경'],['요골신경 얕은가지','손등 쪽 신경'],['신경혈관 다발','신경과 혈관'],['복압','배 속 압력'],['소흉근','가슴 속근육(소흉근)'],['장두 힘줄','이두근 힘줄'],['근복','근육'],['부종','부기'],['중립으로 둡니다','곧게 둡니다'],['이 과부하됩니다','에 무리가 갑니다'],['가 과부하됩니다','에 무리가 갑니다'],['부하','부담'],['배굴','젖힘'],['외전·외회전에서','팔을 벌려 바깥으로 돌리면'],['등척성 외전','옆으로 벌려 버티기'],['서서 하는 외전','서서 옆으로 벌리기'],['팔 거상','팔 올리기'],['목굴곡 지구력','목 버티는 힘'],['완전 신전','무릎 끝까지 펴기'],['깊은 굴곡에서','깊이 굽히면'],['신전됩니다','펴집니다'],['신전되며','펴지며'],['과신전','지나치게 펴짐'],['굴곡됩니다','굽혀집니다'],['굴곡 가동범위가 부족합니다','위로 드는 범위가 부족합니다'],['요추를 젖혔다','허리를 젖혔다'],['발목 배측굴곡','발등 당기기'],['저측굴곡','발끝 밀기'],['배측굴곡','발등 당기기'],['상방회전','위로 돌리기'],['하방회전','아래로 돌리기'],['후방경사','뒤로 기울이기'],['전방경사','앞으로 기울이기'],['수평내전','가슴 앞으로 모으기'],['외회전','바깥으로 돌리기'],['내회전','안으로 돌리기'],['측굴','옆으로 기울이기'],['회외','손바닥 위로 돌리기'],['회내','손바닥 아래로 돌리기'],['회전','돌리기'],['거상','올리기'],['하강','내리기'],['후인','뒤로 모으기'],['전인','앞으로 내밀기'],['외전','옆으로 벌리기'],['내전','안으로 모으기'],['굴곡','굽히기'],['신전','펴기'],['외번','발 바깥으로 돌리기'],['내번','발 안으로 돌리기'],['견갑골','날개뼈'],['상완골두','위팔뼈 머리'],['상완골','위팔뼈'],['대퇴골','허벅지뼈'],['슬개골','무릎 앞뼈'],['고관절','엉덩이관절'],['경추','목뼈'],['요추','허리뼈'],['흉추','등뼈'],['경골','정강이뼈'],['종골','발뒤꿈치뼈'],['대퇴사두근','허벅지 앞 근육'],['늑골','갈비뼈'],['전완','아래팔'],['상완','위팔'],['편심성','버티며 늘어나는'],['저역치','약한'],['등척성','움직이지 않고 버티기']];
const JOSA={을:['을','를'],를:['을','를'],은:['은','는'],는:['은','는'],이:['이','가'],가:['이','가'],과:['과','와'],와:['과','와'],으로:['으로','로'],로:['으로','로']};
function easy(t){if(!isC())return t;for(const [a,b] of EASY)t=t.replace(new RegExp('(?<![가-힣])'+a+'(으로|을|를|은|는|이|가|과|와|로)?(?![가-힣])'+(/[골추완]$|근$|됩니다$|되며$|에서$|[다)]$|돌아$|절$|부$/.test(a)?'|'+a:''),'g'),(m,j)=>{const c=(b.charCodeAt(b.length-1)-0xac00)%28;return b+(j?JOSA[j][(j==='으로'||j==='로')&&c===8?1:c?0:1]:'');});return t;}
const isC=()=>S.role==='client';
const scope=()=>S.role==='trainer'?'<div class="note">검사와 테크닉은 위험 신호를 거르고 의뢰를 판단하는 참고로 쓰세요. 진단과 치료는 의료인의 업무입니다.</div>':'';
const go=h=>{location.hash=h;}, tab=h=>{location.replace('#'+h);};
const chips=(list,cur,act)=>`<div class="chips">${list.map(([v,k])=>`<button data-a="${act}" data-v="${v}" aria-pressed="${v===cur}">${k}</button>`).join('')}</div>`;
const row=(a,v,b,s,x='')=>`<button data-a="${a}" data-v="${v}" ${x}><span><b>${b}</b><small>${s}</small></span>${ic('go')}</button>`;
const doseT=i=>i.t==='t'?`${i.h}초 × ${i.r>1?i.r+'회':i.s+'회'}`:i.r===1&&i.h?`${i.s}세트 × ${i.h}초`:`${i.s}세트 × ${i.r}회${i.h?`, ${i.h}초 유지`:''}`;
const barTop=(right='')=>`<div class="bar"><button class="icon" data-a="back" aria-label="뒤로">${ic('back')}</button><span style="display:flex">${right}</span></div>`;

/* ---- 지도 ---- */
const VB={'':[0,0,400,846],neck:[110,0,180,190],shoulder:[70,100,260,200],arm:[245,140,132,320],trunk:[95,135,210,300],hip:[95,320,210,190],thigh:[95,365,210,265],leg:[105,585,190,255]};
function vMap(){const [v,l]=[U.plate.startsWith('front')?'front':'back',U.plate.endsWith('sup')?'sup':'deep'];
 return `<div class="home"><div class="top"><span class="brand">바른몸</span><button class="search" data-a="search">${ic('find')}근육·증상 검색</button><button class="icon" data-a="settings" aria-label="설정">${ic('set')}</button></div>
 <div class="stage"><div class="sw"><div>${[['front','앞'],['back','뒤']].map(([k,t])=>`<button data-a="side" data-v="${k}" aria-pressed="${k===v}">${t}</button>`).join('')}</div><div>${[['sup','표층'],['deep','심층']].map(([k,t])=>`<button data-a="layer" data-v="${k}" aria-pressed="${k===l}">${t}</button>`).join('')}</div><div><button data-a="names" aria-pressed="${U.names}">이름</button></div></div>
 ${bodySVG(U.plate,{tap:true,vb:VB[U.reg].join(' ')})}<svg class="wires" aria-hidden="true"></svg><div class="names"></div><p class="hint">몸을 짚으면<br>근육 이름이 떠요</p></div>
 <div class="pickbox"></div>
 ${chips([['','전체'],...REGIONS],U.reg,'reg')}</div>`;}
/* 지도 좌표를 화면 좌표로 */
function toStage(x,y){const g=$('.stage svg.body'),m=g.getScreenCTM(),b=$('.stage').getBoundingClientRect();return [m.a*x+m.e-b.left,m.d*y+m.f-b.top];}
function setPick(id,side){const st=$('.stage');if(!st)return;if(side)U.pickSide=side;U.pick=id||'';const m=M(U.pick),x=!m&&XN[U.pick];
 $('.hot',st).innerHTML=U.pick?hotLayer(U.pick,U.plate):'';$('.base',st).classList.toggle('dim',!!U.pick);
 $('.pickbox').innerHTML=m?`<div class="pick"><div><h3>${m.k}</h3><p>${m.n!==m.k?m.n+', ':''}${m.e}</p><p>${isC()?PLAIN[m.id][0][0]:m.ac[0]}</p></div><button class="btn" style="width:auto" data-a="muscle" data-v="${m.id}">자세히</button></div>`:x?`<div class="pick"><div><h3>${x[0]}</h3><p>${x[1]}</p></div></div>`:'';placeTags();}
/* 이름표: 고른 구조 하나, 또는 '이름'을 켜면 보이는 근육 전부 */
function placeTags(){const st=$('.stage');if(!st)return;const W=st.clientWidth,H=st.clientHeight,box=$('.names'),wire=$('.wires'),vb=VB[U.reg];wire.setAttribute('viewBox',`0 0 ${W} ${H}`);$('.hint').hidden=!!U.pick||U.names;
 const pt=(id,s)=>{const c=anchorOf(id,U.plate,s);return c&&toStage(c[0],c[1]);};let tags='',lines='';
 if(U.names){const inV=c=>c&&c[1]>vb[1]&&c[1]<vb[1]+vb[3]&&c[0]>vb[0]&&c[0]<vb[0]+vb[2],ids=[...new Set(PL[U.plate].filter(s=>isMus(s.id)&&s.a[2]>1.6&&(shown(s.id,U.plate)>.3||whereIs(s.id)===U.plate)).map(s=>s.id))].map(id=>[id,[anchorOf(id,U.plate,1),anchorOf(id,U.plate,-1)].filter(inV)]).filter(([,a])=>a.length).sort((a,b)=>a[1][0][1]-b[1][0][1]);
  /* 이름표를 양쪽에 고르게 나눠 붙인다. 왼쪽 위에는 앞뒤 단추가 있어 비워 둔다 */
  const L=[],Rr=[],top=276;let gap=24;ids.forEach(([id,a])=>{const l=a.find(c=>c[0]<200),q=a.find(c=>c[0]>=200)||a[0],P=l&&toStage(l[0],l[1]);if(l&&P[1]>top-10&&P[0]>30&&(L.length<Rr.length||q===l))L.push([id,P]);else Rr.push([id,toStage(q[0],q[1])]);});
  const lay=(a,y0)=>{gap=Math.min(24,(H-20-y0)/a.length);let y=y0;a.sort((p,q)=>p[1][1]-q[1][1]);a.forEach(t=>{t[2]=Math.max(y,t[1][1]);y=t[2]+gap;});let end=H-14;for(let i=a.length-1;i>=0;i--){a[i][2]=Math.min(end,a[i][2]);end=a[i][2]-gap;}};lay(L,top);lay(Rr,16);
  const mk=(a,left)=>a.forEach(([id,p,y])=>{const on=id===U.pick;tags+=`<button class="nm ${on?'on':''}" data-a="pickn" data-v="${id}" data-s="${left?-1:1}" style="top:${y}px;${left?'left:8px':'right:8px'}">${M(id).k}</button>`;const x=left?66:W-66;lines+=`<path d="M${x},${y}L${p[0]},${p[1]}"/><circle cx="${p[0]}" cy="${p[1]}" r="2.4"/>`;});mk(L,1);mk(Rr,0);
 }else if(U.pick){const p=pt(U.pick,U.pickSide||1);if(p){$('.pick')?.classList.toggle('hi',p[1]>H-110);const above=p[1]>90,y=above?p[1]-46:p[1]+46,x=Math.max(84,Math.min(W-74,p[0]));tags=`<span class="nm one" style="top:${y}px;left:${x}px">${M(U.pick)?.k||XN[U.pick][0]}</span>`;lines=`<path d="M${x},${y}L${p[0]},${p[1]}"/><circle cx="${p[0]}" cy="${p[1]}" r="3.500"/>`;}}
 box.innerHTML=tags;wire.innerHTML=lines;}
/* 손가락 아래, 없으면 가까운 근육. 뼈나 힘줄을 짚었어도 바로 옆에 근육이 있으면 근육을 고른다 */
function hitMuscle(x,y){let bone=null;for(const r of [0,5,9,14,20]){for(let i=0;i<(r?8:1);i++){const a=i*Math.PI/4,e=document.elementFromPoint(x+Math.cos(a)*r,y+Math.sin(a)*r)?.closest?.('.stage .mu');if(!e)continue;const h=[e.dataset.m,+e.dataset.s];if(isMus(h[0]))return h;if(r<6)bone=bone||h;}if(r>=9&&bone)return bone;}return bone;}
let scrub=false;
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('.stage svg.body'))return;scrub=true;const h=hitMuscle(e.clientX,e.clientY);if(h&&h[0]===U.pick&&h[1]===U.pickSide){U.again=true;}else{U.again=false;setPick(h?.[0],h?.[1]);}});
document.addEventListener('pointermove',e=>{if(!scrub)return;const h=hitMuscle(e.clientX,e.clientY);if(h&&(h[0]!==U.pick||h[1]!==U.pickSide)){U.again=false;setPick(h[0],h[1]);}});
for(const n of ['pointerup','pointercancel'])document.addEventListener(n,()=>{scrub=false;});
addEventListener('resize',()=>placeTags());
let zoomRaf;function zoomTo(r){const svg=$('.stage svg.body');if(!svg)return;const a=svg.getAttribute('viewBox').split(' ').map(Number),b=VB[r],t0=performance.now();cancelAnimationFrame(zoomRaf);
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){svg.setAttribute('viewBox',b.join(' '));return placeTags();}
 const f=n=>{const t=Math.min(1,(n-t0)/360),k=1-Math.pow(1-t,3);svg.setAttribute('viewBox',a.map((x,i)=>f1(x+(b[i]-x)*k)).join(' '));if(t<1)zoomRaf=requestAnimationFrame(f);else placeTags();};$('.names').innerHTML=$('.wires').innerHTML='';zoomRaf=requestAnimationFrame(f);}

/* ---- 근육 ---- */
function vMuscle(id){const m=M(id);if(!m)return vMap();const pl=whereIs(id),fav=S.fav.includes(id),fact=(k,v,c='')=>`<div class="${c}"><dt>${k}</dt><dd>${v}</dd></div>`;
 if(isC()&&(U.mt==='p'||U.mt==='t'))U.mt='a';const rel=CONDS.filter(c=>c.te.some(x=>x[1]===id));
 const conds=rel.length?`<h2>관련 질환</h2><div class="rows">${rel.map(c=>row('cond',c.id,c.k,c.z)).join('')}</div>`:'';
 const pane={
 a:()=>isC()?`<h2 style="margin-top:0">하는 일</h2><ul class="dots">${PLAIN[id][0].map(x=>`<li>${x}</li>`).join('')}</ul><h2>이런 통증과 관련 있어요</h2><p>${PLAIN[id][1]}</p>${conds}<details style="margin-top:20px"><summary>해부학 자세히${ic('go')}</summary><dl class="facts" style="margin:0">${fact('시작점',m.o)}${fact('끝점',m.i)}${fact('신경',m.nv,'nv')}</dl></details>`:`<dl class="facts" style="margin:0">${fact('기시',m.o)}${fact('정지',m.i)}${fact('신경',m.nv,'nv')}${fact('작용',`<ul class="dots">${m.ac.map(x=>`<li>${x}</li>`).join('')}</ul>`)}</dl><h2>연관통 양상</h2><p>${m.tp}</p>${conds}`,
 p:()=>`${scope()}<h2 style="margin-top:0">촉진 순서</h2><ol class="steps">${m.p.map(x=>`<li>${x}</li>`).join('')}</ol><h2>도수근력검사</h2><p>${m.mt}</p><h2>길이와 기능</h2><p>${m.ln}</p>${(t=>t.length?`<h2>관련 검사</h2>${t.map(testHTML).join('')}`:'')(TESTS.filter(t=>t.m.includes(id)))}`,
 t:()=>`${scope()}<div class="rows" style="margin-top:-14px">${m.te.map(T).map(t=>`<button data-a="tech" data-v="${t.id}" data-m="${id}"><span><b>${t.k}</b><small>${t.sum}</small></span>${ic('go')}</button>`).join('')}</div>`,
 e:()=>`<div class="grid">${m.ex.map(E).map(exCard).join('')}</div>`,
 n:()=>`<label for="mnote" style="margin-top:0">내 메모</label><textarea id="mnote" data-note="${id}" maxlength="4000" placeholder="촉진 요령, 자주 쓰는 순서를 적어 두세요" style="min-height:180px">${esc(S.notes[id])}</textarea><p class="mute small" style="margin-top:8px">입력하는 대로 이 기기에 저장됩니다. 대상자 정보는 프로그램에 적으세요.</p>`}[U.mt]();
 return `<div class="plate">${barTop(`<button class="icon" data-a="fav" data-v="${id}" aria-pressed="${fav}" aria-label="즐겨찾기">${ic('star',fav?'style="fill:#FFD257;stroke:#FFD257"':'')}</button>`)}${bodySVG(pl,{on:[id],vb:focusBox(id,pl),label:m.k+' 위치'})}</div>
 <div class="name"><h1>${m.k}</h1><p>${m.n!==m.k?m.n+', ':''}${m.e}</p></div>
 <div class="seg">${[['a',isC()?'설명':'해부'],...(isC()?[]:[['p','평가'],['t','테크닉']]),['e','운동'],['n','메모']].map(([k,t])=>`<button data-a="mt" data-v="${k}" aria-pressed="${k===U.mt}">${t}</button>`).join('')}</div>
 <div class="pad">${pane}${U.mt==='n'?'':`<div class="warn"><b>주의할 점</b>${m.w}</div>`}</div>`;}
const USEK={확인:'양성이면 의심이 커짐',배제:'음성이면 가능성이 낮아짐',재현:'증상 재현, 다른 결과와 함께',의뢰:'양성이면 의뢰 고려',묶음:'여러 검사를 묶어 해석'};
const testHTML=t=>{const c=CONDS.filter(x=>x.t.includes(t.k));return `<details data-t="${esc(t.k)}" ${U.open===t.k?'open':''}><summary><span>${t.k}<small>${USEK[t.use]}</small></span>${ic('go')}</summary><div class="tfig"></div><dl class="facts" style="margin:0"><div><dt>방법</dt><dd>${t.do}</dd></div><div><dt>양성</dt><dd>${t.pos}</dd></div><div><dt>해석</dt><dd>${t.mean}</dd></div>${c.length?`<div><dt>질환</dt><dd>${c.map(x=>`<button class="link" data-a="cond" data-v="${x.id}">${x.k}</button>`).join('')}</dd></div>`:''}</dl></details>`;};
const exCard=e=>`<button class="card" data-a="ex" data-v="${e.id}">${thumb(e.id)}<b>${e.k}</b><small>${e.c}, ${M(e.t[0]).k}</small></button>`;

/* ---- 평가 ---- */
function vAssess(){const s=U.asec;let b='';
 if(s==='flag')b=flagHTML();
 if(s==='test')b=chips(REGIONS,U.ar,'ar').replace('class="chips"','class="chips" style="margin:-10px -20px 8px"')+scope()+CLUSTERS.filter(c=>c.g===U.ar).map(c=>`<div class="note"><b>${c.k}</b><ul class="dots" style="margin:8px 0">${c.l.map(x=>`<li>${x}</li>`).join('')}</ul>${c.m}<br><small class="mute">${c.s}</small></div>`).join('')+TESTS.filter(t=>t.g===U.ar).map(testHTML).join('')+`<p class="mute small" style="margin-top:18px">검사 하나로 결론을 내리지 말고 병력, 증상 재현, 좌우 비교를 함께 해석하세요.</p>`;
 if(s==='nerve')b=`<table class="t"><thead><tr><th>분절</th><th>근력</th><th>감각</th><th>반사</th></tr></thead><tbody>${NEURO.map(r=>`<tr>${r.map(c=>`<td>${c||'없음'}</td>`).join('')}</tr>`).join('')}</tbody></table><div class="warn">근력 저하가 진행하거나, 반사가 항진되고 병적 반사가 보이면 바로 의뢰하세요. 분절 분포는 개인차가 있습니다.</div>`;
 if(s==='rom')b=ROM.map(([,k,l])=>`<h2>${k}</h2>${l.map(([n,d])=>`<div class="rom"><span>${n}</span><i style="--w:${d/1.8}%"></i><b>${d}°</b></div>`).join('')}`).join('').replace('<h2>','<h2 style="margin-top:0">')+`<p class="mute small" style="margin-top:20px">성인 평균 참고값입니다. 나이, 성별, 측정 자세에 따라 달라지므로 반대쪽과 비교하세요.</p>`;
 return `<div class="pad" style="padding-bottom:0"><h1>평가</h1></div><div class="seg" style="margin-top:12px">${[['flag','위험 신호'],['test','Special test'],['nerve','신경근'],['rom','가동범위']].map(([k,t])=>`<button data-a="asec" data-v="${k}" aria-pressed="${k===s}">${t}</button>`).join('')}</div><div class="pad">${b}</div>`;}

const flagHTML=()=>REDFLAGS.map(f=>f.u?`<div class="stop"><h2>${f.t}</h2><ul class="dots">${f.l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`:`<h2>${isC()?f.t.replace('시술을 멈추고 의사에게 의뢰','운동을 멈추고 병원 진료').replace('목 시술 전에 확인','목이 아플 때 꼭 확인'):f.t}</h2><ul class="dots">${f.l.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')+`<div class="warn">하나라도 해당하면 ${isC()?'운동을':'테크닉과 운동을'} 진행하지 않습니다. 이 목록에 없다고 안전이 보장되지는 않습니다.</div>`;
function vFlags(){return `${barTop()}<div class="pad" style="padding-top:6px"><h1 style="margin-bottom:16px">위험 신호</h1>${flagHTML()}</div>`;}
/* ---- 테크닉 ---- */
function vTechs(){const cs=['연부조직','신경근','관절','도구'];return `<div class="pad" style="padding-bottom:0"><h1>운동·테크닉</h1></div>${exSeg('tech')}<div class="pad" style="padding-top:18px">${scope()}${cs.map(c=>`<h2>${c}</h2><div class="rows">${TECHS.filter(t=>t.c===c).map(t=>row('tech',t.id,t.k,t.sum)).join('')}</div>`).join('')}</div>`;}
function vTech(id){const t=T(id);if(!t)return vTechs();const ms=MUSCLES.filter(m=>m.te.includes(id));const tm=M(U.tm);
 return `${barTop()}<div class="pad" style="padding-top:6px"><h1>${t.k}</h1><p class="mute" style="margin-top:4px">${t.e}</p><p style="margin-top:14px">${t.sum}</p>
 <div class="dose">${t.dose.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>
 <h2>순서</h2><ol class="steps">${t.st.map(x=>`<li>${x}</li>`).join('')}</ol>
 <h2>적용</h2><ul class="dots">${t.why.map(x=>`<li>${x}</li>`).join('')}</ul>
 <div class="warn"><b>금기와 주의</b><ul class="dots">${t.no.map(x=>`<li>${x}</li>`).join('')}</ul></div>
 <h2>근거 메모</h2><p>${t.ev}</p>
 ${ms.length?`<h2>자주 쓰는 근육</h2><div class="chips" style="flex-wrap:wrap;padding:0">${ms.map(m=>`<button data-a="muscle" data-v="${m.id}">${m.k}</button>`).join('')}</div>`:''}</div>
 <div class="dock"><button class="btn sub" data-a="timer" data-v="${id}">타이머 ${t.hold}초</button><button class="btn" data-a="add" data-t="t" data-v="${id}" ${tm&&tm.te.includes(id)?`data-m="${tm.id}"`:''}>프로그램에 담기</button></div>`;}

/* ---- 운동 ---- */
const exSeg=c=>isC()?'':`<div class="seg" style="margin-top:10px">${[['ex','운동'],['tech','테크닉']].map(([k,t])=>`<button data-a="tab" data-v="${k}" aria-pressed="${k===c}">${t}</button>`).join('')}</div>`;
function vExs(){const l=EXERCISES.filter(e=>(!U.exr||e.r===U.exr)&&(!U.exc||e.c===U.exc));
 return `<div class="pad" style="padding-bottom:4px"><h1>${isC()?'운동':'운동·테크닉'}</h1></div>${exSeg('ex')}${chips([['','전체'],...REGIONS],U.exr,'exr')}${chips([['','모든 목적'],['신장','신장'],['근력','근력'],['조절','조절'],['가동','가동']],U.exc,'exc').replace('class="chips"','class="chips" style="padding-top:0"')}<div class="pad" style="padding-top:10px">${l.length?`<div class="grid">${l.map(exCard).join('')}</div>`:`<p class="mute">이 조건에 맞는 운동이 없습니다. 목적을 ‘모든 목적’으로 바꿔 보세요.</p>`}</div>`;}
function doseFor(e,g){if(!g||e.c==='신장'||e.c==='가동')return e.d;if(e.c==='조절'&&g!=='pain')return e.d;if(g==='mobility')return e.d;const s=GOALS[g].s;return e.d[1]<=3?e.d:[s[0],s[1],g==='pain'?s[2]:e.d[2],s[3]];}
const acheHTML=p=>`<div class="ache"><h3>${p[0]}</h3><dl><dt>이유</dt><dd>${easy(p[1])}</dd><dt>해결</dt><dd><b>${easy(p[2])}</b></dd></dl></div>`;
const LIGHT='<div class="light"><div><b>0~3점</b>계속해도 됩니다</div><div><b>4~5점</b>무게·범위를 줄입니다</div><div><b>6점 이상</b>멈춥니다</div></div><p class="mute small" style="margin-top:10px">운동 뒤 통증이 24시간 안에 평소로 돌아오면 알맞은 양입니다. 날카로운 통증, 저림, 힘 빠짐은 점수와 관계없이 멈춥니다.</p>';
function vEx(id){const e=E(id);if(!e)return vExs();const d=e.d,mp=miniPlates(e.t,'쓰이는 근육'),D=DEEP[id],cs=CONDS.filter(c=>c.ph.some(p=>p[2].includes(id)));
 const pane={h:()=>`${D?`<p style="margin-bottom:18px">${D.z}</p>`:''}${figSteps(id)}
 <div class="dose"><div><small>세트</small><b>${d[0]}</b></div><div><small>반복</small><b>${d[1]}회</b></div>${d[2]?`<div><small>유지</small><b>${d[2]}초</b></div>`:''}<div><small>휴식</small><b>${d[3]}초</b></div></div>
 <h2>${isC()?'이렇게 하세요':'말로 짚어 줄 것'}</h2><ul class="dots">${e.cue.map(x=>`<li>${x}</li>`).join('')}</ul>
 <div class="warn"><b>흔한 오류</b>${e.err}</div>
 <h2>난이도 조절</h2><div class="two"><div><b>쉽게</b>${e.dn}</div><div><b>어렵게</b>${e.up}</div></div>`,
 p:()=>`<div class="warn" style="margin:0 0 8px"><b>먼저 확인할 사람</b>${D.x}${isC()?'에 해당하면 담당자나 의사에게 먼저 물어보세요.':''}</div>
 <h2>하다가 아프다면</h2>${D.p.map(acheHTML).join('')}<h2>통증 점수로 판단하기</h2>${LIGHT}`,
 a:()=>`<h2 style="margin-top:0">${isC()?'왜 도움이 되나요':'움직임 원리'}</h2><p>${isC()?D.z:D.w}</p>
 <h2>쓰이는 근육</h2><div class="mini ${mp.length>1?'two2':''}">${mp.join('')}<div>${e.t.map(x=>`<button data-a="muscle" data-v="${x}">${M(x).k}</button>`).join('')}</div></div>
 ${isC()?`<details style="margin-top:20px"><summary>해부학 자세히${ic('go')}</summary><p style="padding-bottom:16px">${D.w}</p></details>`:`<h2>근육별 역할</h2><dl class="facts" style="margin:0">${e.t.map(x=>`<div><dt>${M(x).k}</dt><dd>${M(x).ac.join(', ')}</dd></div>`).join('')}</dl>`}
 ${cs.length?`<h2>이 운동을 쓰는 질환</h2><div class="rows">${cs.map(c=>row('cond',c.id,c.k,c.ph.filter(p=>p[2].includes(id)).map(p=>p[0]).join(', '))).join('')}</div>`:''}`}[D?U.et:'h']();
 return `<div class="big">${barTop().replace('class="bar"','class="bar" style="background:var(--soft)"')}${fig3(id)}</div>
 <div class="name"><h1>${e.k}</h1><p>${e.e}</p></div>
 <div class="seg">${[['h','방법'],['p','통증·주의'],['a',isC()?'효과':'해부']].map(([k,t])=>`<button data-a="et" data-v="${k}" aria-pressed="${k===U.et}">${t}</button>`).join('')}</div>
 <div class="pad">${pane}</div>
 <div class="dock"><button class="btn" data-a="add" data-t="e" data-v="${id}">프로그램에 담기</button></div>`;}
/* ---- 질환 ---- */
function vConds(){const l=CONDS.filter(c=>!U.cr||c.r===U.cr);return `<div class="pad" style="padding-bottom:4px"><h1>${isC()?'어디가 불편하세요?':'근골격계 질환'}</h1></div>${chips([['','전체'],...REGIONS.map(([a,b])=>[a,{trunk:'허리',thigh:isC()?'무릎·허벅지':'무릎·허벅지',arm:'팔꿈치·손',leg:'발목·발',shoulder:'어깨',hip:'골반·고관절',neck:'목'}[a]])],U.cr,'cr')}<div class="pad" style="padding-top:8px"><div class="rows"><button class="lead" data-a="flags"><span><b>위험 신호 먼저 확인하기</b><small>해당하면 운동보다 병원이 먼저입니다</small></span>${ic('go')}</button>${l.map(c=>row('cond',c.id,c.k,isC()?c.z:c.s.join(', '))).join('')}</div>${isC()?'<p class="mute small" style="margin-top:16px">이름만 보고 스스로 진단하지 마세요. 담당자나 의사에게 들은 이름을 찾아보는 용도입니다.</p>':''}</div>`;}
function vCond(id){const c=CD(id);if(!c)return vConds();const ms=[...new Set(c.te.map(x=>x[1]))],pl=bestPlate(ms),C=isC();if(C&&U.ct==='t')U.ct='f';
 const pane={f:()=>C?`<p>${c.z}</p><h2>흔한 증상</h2><ul class="dots">${c.s.map(x=>`<li>${x}</li>`).join('')}</ul><h2>왜 아픈가요</h2><p>${easy(c.w)}</p><h2>집에서 할 일</h2><ul class="dots">${c.h.map(x=>`<li>${x}</li>`).join('')}</ul><h2>얼마나 걸리나요</h2><p>${c.tm}</p><div class="warn"><b>이럴 때는 진료가 먼저</b>${easy(c.d)}</div>`
  :`<h2 style="margin-top:0">특징</h2><p>${c.f}</p><h2>통증이 생기는 이유</h2><p>${c.w}</p><h2>주요 증상</h2><ul class="dots">${c.s.map(x=>`<li>${x}</li>`).join('')}</ul><h2>경과</h2><p>${c.tm}</p><div class="warn"><b>감별과 의뢰</b>${c.d}</div><h2>고객에게 이렇게 설명하세요</h2><p>${c.z}</p><ul class="dots" style="margin-top:10px">${c.h.map(x=>`<li>${x}</li>`).join('')}</ul>`,
 e:()=>`<div class="warn" style="margin:0"><b>피할 것</b>${c.no}</div>${c.ph.map((p,i)=>`<section class="phase"><header><b>${i+1}</b><div><h3>${p[0]}</h3><p>다음 단계 기준: ${easy(p[1])}</p></div></header><div class="grid">${p[2].map(E).map(exCard).join('')}</div><button class="btn sub" data-a="phase" data-v="${c.id}" data-i="${i}">이 단계로 프로그램 만들기</button></section>`).join('')}<h2>통증 점수로 판단하기</h2>${LIGHT}`,
 t:()=>`${scope()}<h2 style="margin-top:0">Special test</h2>${c.t.map(k=>TESTS.find(t=>t.k===k)).map(testHTML).join('')}<h2>테크닉</h2><div class="rows">${c.te.map(([t,m])=>`<button data-a="tech" data-v="${t}" data-m="${m}"><span><b>${T(t).k}</b><small>${M(m).k}</small></span>${ic('go')}</button>`).join('')}</div>`}[U.ct]();
 return `<div class="plate">${barTop()}${bodySVG(pl,{on:ms,vb:regionBox(ms,pl),label:c.k+' 관련 근육'})}</div><div class="name"><h1>${c.k}</h1><p>${c.e}</p></div>
 <div class="seg">${[['f',C?'설명':'특징'],['e','단계별 운동'],...(C?[]:[['t','검사·테크닉']])].map(([k,t])=>`<button data-a="ct" data-v="${k}" aria-pressed="${k===U.ct}">${t}</button>`).join('')}</div>
 <div class="pad">${pane}<p class="src">참고: ${c.src}</p></div>`;}

/* ---- 프로그램 ---- */
const day=t=>{const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일`;};
function vProgs(){const l=S.programs;return `<div class="pad" style="padding-bottom:0"><h1>프로그램</h1></div>${progSeg('prog')}<div class="pad" style="padding-top:8px">${l.length?`<div class="rows" style="margin-top:10px">${l.map(p=>row('prog',p.id,esc(p.name),`${GOALS[p.goal].k}, ${p.items.length}개 항목${p.logs.length?`, 최근 기록 ${day(p.logs[p.logs.length-1].at)}`:''}`)).join('')}</div>`:`<div class="empty" style="margin-top:18px">${bodySVG('backsup',{vb:'60 90 280 200',label:''})}<h3>아직 만든 프로그램이 없습니다</h3><p class="mute" style="margin-top:6px">대상자별로 테크닉과 운동을 묶고 통증 변화를 기록하세요.</p></div>`}
 <div class="btns"><button class="btn" data-a="newprog">${ic('plus')}새 프로그램</button></div>
 <h2>추천 구성으로 시작</h2><div class="rows">${PRESETS.map((p,i)=>row('preset',i,p.k,isC()?`운동 ${p.ex.length}개`:`테크닉 ${p.te.length}개, 운동 ${p.ex.length}개`)).join('')}</div><p class="mute small" style="margin-top:16px">일반적인 출발점입니다. 평가 결과와 반응에 맞춰 항목과 강도를 바꾸세요.</p></div>`;}
const prog=id=>S.programs.find(p=>p.id===id);
const itemPic=i=>i.t==='e'?thumb(i.id):`<span class="tb">${i.m?bodySVG(whereIs(i.m),{on:[i.m],vb:focusBox(i.m,whereIs(i.m)),label:''}):ic('tech')}</span>`;
const itemName=i=>i.t==='e'?E(i.id).k:T(i.id).k+(i.m?` (${M(i.m).k})`:'');
function vProg(id){const p=prog(id);if(!p)return vProgs();
 const f=(k,n,l,i)=>`<label>${l}<input type="number" inputmode="numeric" min="0" data-k="${k}" data-i="${i}" value="${n}"></label>`;
 return `${barTop(`<button class="icon" data-a="editprog" aria-label="정보 수정">${ic('set')}</button>`)}<div class="pad" style="padding-top:6px"><h1>${esc(p.name)}</h1><p class="mute" style="margin-top:6px"><b>${GOALS[p.goal].k}</b> ${GOALS[p.goal].f}</p>${p.memo?`<p style="margin-top:12px;white-space:pre-wrap">${esc(p.memo)}</p>`:''}
 ${p.items.length?p.items.map((it,i)=>`<div class="item"><header>${itemPic(it)}<button data-a="${it.t==='e'?'ex':'tech'}" data-v="${it.id}"><b>${itemName(it)}</b><br><small class="mute">${it.t==='e'?'운동':'테크닉'}</small></button></header>
 <div class="knobs">${f('s',it.s,'세트',i)}${f('r',it.r,'반복',i)}${f('h',it.h,'유지(초)',i)}${f('q',it.q,'휴식(초)',i)}</div>
 <div class="tools"><button data-a="up" data-v="${i}" ${i?'':'disabled style="opacity:.35"'}>위로</button><button data-a="down" data-v="${i}" ${i<p.items.length-1?'':'disabled style="opacity:.35"'}>아래로</button><button data-a="del" data-v="${i}">빼기</button></div></div>`).join(''):`<p class="mute" style="margin:26px 0 0">담긴 항목이 없습니다. 운동이나 테크닉 화면에서 ‘프로그램에 담기’를 누르세요.</p>`}
 <div class="btns h"><button class="btn sub" data-a="tab" data-v="ex">운동 고르기</button>${isC()?'':'<button class="btn sub" data-a="tab" data-v="tech">테크닉 고르기</button>'}</div>
 <h2>통증 기록</h2>${chart(p)}${p.logs.slice(-5).reverse().map(l=>`<div class="facts"><div><dt>${day(l.at)}</dt><dd><b>${l.pain}/10</b>${l.note?` ${esc(l.note)}`:''}</dd></div></div>`).join('')}
 <div class="btns"><button class="btn line" data-a="log">오늘 상태 기록</button></div>
 <h2>내보내기</h2><div class="btns h" style="margin-top:0"><button class="btn line" data-a="share">${N?'공유':'글로 복사'}</button>${N?'<button class="btn line" data-a="print">인쇄·PDF</button>':''}</div></div>
 ${p.items.length?`<div class="dock"><button class="btn" data-a="run">세션 시작</button></div>`:''}`;}
function chart(p){const l=p.logs.slice(-10);if(l.length<2)return `<p class="mute">${l.length?'한 번 더 기록하면 변화가 그래프로 보입니다.':'시작 전 통증 점수를 남겨 두면 변화를 비교할 수 있습니다.'}</p>`;
 const W=340,x=i=>26+i*(W-50)/(l.length-1),y=v=>122-v*10.6;return `<svg class="chart" viewBox="0 0 ${W} 150" role="img" aria-label="통증 변화 ${l[0].pain}점에서 ${l[l.length-1].pain}점">${[0,5,10].map(v=>`<line x1="24" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="0" y="${y(v)+4}">${v}</text>`).join('')}<path d="${l.map((o,i)=>(i?'L':'M')+f1(x(i))+','+f1(y(o.pain))).join('')}"/>${l.map((o,i)=>`<circle cx="${f1(x(i))}" cy="${f1(y(o.pain))}" r="4"/>`).join('')}<text x="24" y="146">${day(l[0].at)}</text><text x="${W}" y="146" text-anchor="end">${day(l[l.length-1].at)}</text></svg>`;}
function shareText(p){return `${p.name}\n목표: ${GOALS[p.goal].k}\n\n`+p.items.map((i,n)=>`${n+1}. ${itemName(i)}: ${doseT(i)}${i.t==='e'?`\n   - ${E(i.id).cue.join('\n   - ')}`:''}`).join('\n')+'\n\n통증이 심해지거나 저림, 어지럼이 생기면 멈추고 담당자에게 알려 주세요.';}

/* ---- 검색, 설정, 시트 ---- */
function vSearch(){return `<div class="bar"><button class="icon" data-a="back" aria-label="뒤로">${ic('back')}</button><input id="q" type="search" placeholder="예: 두통, 오십견, 승모근" value="${esc(U.q)}" aria-label="검색어" style="margin-right:12px" autocomplete="off"></div><div class="pad" style="padding-top:4px" id="res">${results()}</div>`;}
function results(){const q=U.q.trim().toLowerCase().replace(/\s+/g,'');const has=(...a)=>a.join(' ').toLowerCase().replace(/\s+/g,'').includes(q);
 if(!q){const f=S.fav.map(M);return (f.length?`<h2 style="margin-top:8px">즐겨찾기</h2><div class="rows">${f.map(m=>row('muscle',m.id,m.k,m.e)).join('')}</div>`:'')+REGIONS.map(([r,k])=>`<h2>${k}</h2><div class="rows">${MUSCLES.filter(m=>m.r===r).map(m=>row('muscle',m.id,m.k,`${m.n!==m.k?m.n+', ':''}${m.e}`)).join('')}</div>`).join('');}
 const a=MUSCLES.filter(m=>has(m.k,m.n,m.e)),b=MUSCLES.filter(m=>!a.includes(m)&&has(m.tp)),c=MUSCLES.filter(m=>!a.includes(m)&&!b.includes(m)&&has(m.ac.join(' '),m.nv)),cd=CONDS.filter(x=>has(x.k,x.e,x.s.join(' '),x.z)),ts=isC()?[]:TESTS.filter(x=>has(x.k,x.mean)),e=EXERCISES.filter(x=>has(x.k,x.e)),t=isC()?[]:TECHS.filter(x=>has(x.k,x.e,x.why.join(' ')));
 const g=(h,l,f)=>l.length?`<h2>${h}</h2><div class="rows">${l.map(f).join('')}</div>`:'';
 return g('질환',cd,x=>row('cond',x.id,x.k,x.s.join(', ')))+g('근육',a,m=>row('muscle',m.id,m.k,m.e))+g('이 증상과 관련된 근육',b,m=>row('muscle',m.id,m.k,m.tp))+g('작용·신경',c,m=>row('muscle',m.id,m.k,m.ac.join(', ')))+g('운동',e,x=>row('ex',x.id,x.k,x.e))+g('Special test',ts,x=>row('test',esc(x.k),x.k,x.mean))+g('테크닉',t,x=>row('tech',x.id,x.k,x.sum))||`<p class="mute" style="padding:20px 0">‘${esc(U.q)}’ 결과가 없습니다. ‘승모근’처럼 근육 이름이나 ‘두통’ 같은 증상으로 찾아보세요.</p>`;}
const NOTICE='이 앱은 트레이너, 물리치료사와 그 고객을 위한 참고 자료입니다. 의료기기가 아니며 질병을 진단·치료·예방하지 않습니다. 시술은 각자의 면허와 업무 범위 안에서 하고, 위험 신호가 있으면 의료기관에 의뢰하세요.';
function vSettings(){return `${barTop()}<div class="pad" style="padding-top:6px"><h1>설정</h1><h2>사용자</h2>${chips([['client','고객'],['trainer','트레이너'],['pt','물리치료사']],S.role,'role').replace('class="chips"','class="chips" style="padding:0"')}<p class="mute small" style="margin-top:10px">고객은 쉬운 설명과 운동만, 트레이너와 물리치료사는 검사와 테크닉까지 봅니다.</p><h2>화면</h2>${chips([['auto','기기 설정'],['light','밝게'],['dark','어둡게']],S.theme,'theme').replace('class="chips"','class="chips" style="padding:0"')}
 <h2>기록 보관</h2><p>프로그램과 메모는 이 기기에만 저장되고 외부로 전송되지 않습니다. 앱을 지우면 함께 사라지니 파일로 보관하세요.</p><div class="btns h"><button class="btn line" data-a="export">${N?'파일로 저장':'백업 복사'}</button><button class="btn line" data-a="import">불러오기</button></div><div class="btns"><button class="btn line" data-a="wipe">모든 기록 지우기</button></div>
 <h2>이용 안내</h2><p>${NOTICE}</p><h2>개인정보</h2><p>인터넷 권한을 쓰지 않으며 위치, 연락처, 광고 식별자를 수집하지 않습니다. 대상자는 실명 대신 별칭으로 적는 것을 권합니다.</p>
 <h2>그림과 글꼴 출처</h2><p class="mute small">근육 도판과 근육 위치: BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International (creativecommons.org/licenses/by/4.0). 매끈하게 다듬고 색을 입혔으며, 원본에 없는 근육 8종과 흉요근막은 새로 만들어 넣었습니다. 형상 정리: Human Atlas (Dagno anatomy-model).</p><p class="mute small" style="margin-top:8px">3D 사람: MakeHuman (CC0).</p><p class="mute small" style="margin-top:8px">글꼴: Pretendard, Hahmlet (SIL Open Font License 1.1).</p><p class="mute small" style="margin-top:20px">여민쌤의 바른몸 1.6.0</p></div>`;}
let lastFocus;
function sheet(h){$('.toast')?.remove();lastFocus=document.activeElement;$('#over').innerHTML=`<div class="sheet"><div role="dialog" aria-modal="true">${h}</div></div>`;const x=$('#over input,#over button');x?.focus({preventScroll:true});}
function closeOver(){stopTimer();N?.keepOn?.(false);$('#over').innerHTML='';lastFocus?.focus?.({preventScroll:true});bars();}
/* 안드로이드 뒤로 가기: 열린 창이 있으면 닫고 true */
window.gyeolBack=()=>{if(!S.ok||!S.role)return false;if($('.run .sheet')){runView();return true;}if($('#over').innerHTML){closeOver();render(true);return true;}return false;};
const cur=()=>prog(location.hash.slice(3));

/* ---- 타이머와 세션 ---- */
let tick,endAt=0,left=0,onEnd=null;
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
let ac;function beep(){N?.vibrate?.(220);if(N){N.beep?.();return;}try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=740;g.gain.setValueAtTime(.18,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.4);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.4);}catch{}}
function stopTimer(){clearInterval(tick);tick=0;}
function startTimer(s,cb){stopTimer();onEnd=cb;endAt=Date.now()+s*1000;left=s;const f=()=>{left=Math.max(0,Math.ceil((endAt-Date.now())/1000));const c=$('.clock');if(!c)return stopTimer();c.textContent=mmss(left);if(!left){stopTimer();beep();onEnd?.();}};tick=setInterval(f,200);f();}
let R=null;
function openTimer(id){const t=T(id);R={kind:'t',items:[{t:'t',id,m:U.tm&&M(U.tm)?.te.includes(id)?U.tm:undefined,s:1,r:t.reps,h:t.hold,q:0}],n:0,set:1,rep:1,mode:'ready'};runView();}
function openRun(p){R={kind:'p',pid:p.id,items:JSON.parse(JSON.stringify(p.items)),n:0,set:1,rep:1,mode:'ready'};runView();}
function runView(){const it=R.items[R.n],x=it.t==='e'?E(it.id):T(it.id),timed=it.h>=3,last=R.n===R.items.length-1;N?.keepOn?.(true);$('.toast')?.remove();
 const total=R.items.reduce((a,i)=>a+i.s,0),done=R.items.slice(0,R.n).reduce((a,i)=>a+i.s,0)+R.set-1;
 const big=R.mode==='rest'?mmss(it.q):R.mode==='gap'?'0:03':timed?mmss(it.h):it.r+'회';
 const state=R.mode==='rest'?'휴식':R.mode==='gap'?`힘을 빼고 ${R.rep}/${it.r}회 준비`:`${it.s>1?`${R.set}/${it.s}세트`:''}${timed?`${it.s>1?', ':''}${R.rep}/${it.r}회`:''}`||'1세트';
 const was=$('#over .fig3');$('#over').innerHTML=`<div class="run" role="dialog" aria-modal="true" aria-label="세션"><div style="display:flex;align-items:center;gap:12px"><div class="prog"><i style="width:${done/total*100}%"></i></div><button class="icon" data-a="endrun" aria-label="닫기">${ic('x')}</button></div>
 ${it.t==='e'?fig3(it.id,{cap:true}):it.m?bodySVG(whereIs(it.m),{on:[it.m],vb:focusBox(it.m,whereIs(it.m)),label:''}):''}
 <h1 style="text-align:center;margin-top:12px;font-size:26px">${itemName(it)}</h1><div class="clock" aria-live="off">${big}</div><p class="mute" style="text-align:center">${state}</p>
 <p style="margin:16px 0;text-align:center">${R.mode==='rest'?`다음: ${R.set}세트`:it.t==='e'?x.cue[(R.set-1)%x.cue.length]:x.st[Math.min(R.rep-1,x.st.length-1)]}</p>
 ${it.t==='e'&&DEEP[it.id]?'<button class="btn sub" data-a="hurt" style="margin-top:auto">하다가 아파요</button>':''}<div class="btns h" style="margin-top:${it.t==='e'?'10px':'auto'}"><button class="btn sub" data-a="skip">${last?'마치기':'다음 항목'}</button><button class="btn" data-a="act">${R.mode==='rest'?'휴식 끝내기':R.mode==='on'?'일시정지':R.mode==='pause'?'계속':R.mode==='gap'?'바로 시작':timed?'시작':'세트 완료'}</button></div></div>`;if(was&&it.t==='e'&&was.dataset.fig===it.id)$('#over .fig3').replaceWith(was);figScan();bars();
 if(R.mode==='pause')$('.clock').textContent=mmss(left);}
function setDone(){const it=R.items[R.n];if(R.set<it.s){R.set++;R.rep=1;if(it.q){R.mode='rest';runView();startTimer(it.q,()=>{R.mode='ready';runView();});}else{R.mode='ready';runView();}}else nextItem();}
function repDone(){const it=R.items[R.n];if(R.rep<it.r){R.rep++;R.mode='gap';runView();startTimer(3,()=>{R.mode='ready';runAct();});}else setDone();}
function nextItem(){stopTimer();if(R.n<R.items.length-1){R.n++;R.set=1;R.rep=1;R.mode='ready';runView();}else{const day=R.kind==='s'&&R.day,p=R.kind==='p'&&prog(R.pid);closeOver();if(day&&S.plan){S.plan.done[day]=true;save();beep();render(true);return toast('오늘 운동을 마쳤습니다. 잘하셨어요.');}if(p){beep();logSheet('세션을 마쳤습니다');}else toast('타이머를 마쳤습니다');}}
function runAct(){const it=R.items[R.n];if(R.mode==='rest'){stopTimer();R.mode='ready';return runView();}
 if(it.h<3)return setDone();
 if(R.mode==='on'){stopTimer();R.mode='pause';return runView();}
 const s=R.mode==='pause'?left:it.h;stopTimer();R.mode='on';runView();startTimer(s,repDone);}
function logSheet(t='오늘 상태 기록'){sheet(`<h2 style="margin:0">${t}</h2><label for="pain">지금 통증 <b id="pv">3</b>/10</label><input id="pain" type="range" min="0" max="10" value="3"><label for="ln">메모</label><textarea id="ln" maxlength="1000" placeholder="반응, 가동범위 변화"></textarea><div class="btns h"><button class="btn sub" data-a="close">건너뛰기</button><button class="btn" data-a="savelog">기록하기</button></div>`);}
function progSheet(p){sheet(`<h2 style="margin:0">${p?'정보 수정':'새 프로그램'}</h2><label for="pn">이름</label><input id="pn" maxlength="60" placeholder="예: 김OO 어깨 1단계" value="${esc(p?.name)}"><label for="pg">목표</label><select id="pg">${Object.entries(GOALS).map(([k,g])=>`<option value="${k}" ${k===(p?.goal||'endure')?'selected':''}>${g.k}: ${g.f}</option>`).join('')}</select><label for="pm">평가 메모</label><textarea id="pm" maxlength="4000" placeholder="주호소, 제한 동작, 주의 사항">${esc(p?.memo)}</textarea><div class="btns h"><button class="btn sub" data-a="${p?'delprog':'close'}">${p?'삭제':'취소'}</button><button class="btn" data-a="saveprog">${p?'저장':'만들기'}</button></div>`);}
let pend=null;
function addSheet(){sheet(`<h2 style="margin:0 0 8px">어디에 담을까요?</h2><div class="rows">${S.programs.map(p=>row('addto',p.id,esc(p.name),GOALS[p.goal].k)).join('')}</div><div class="btns"><button class="btn ${S.programs.length?'sub':''}" data-a="newprog">${ic('plus')}새 프로그램 만들기</button></div>`);}
function mkItem(t,id,m,g){if(t==='e'){const d=doseFor(E(id),g);return {t,id,s:d[0],r:d[1],h:d[2],q:d[3]};}const x=T(id);return {t:'t',id,m:M(m)?m:undefined,s:1,r:x.reps,h:x.hold,q:0};}
async function copy(t,ok){try{await navigator.clipboard.writeText(t);toast(ok);}catch{sheet(`<h2 style="margin:0">직접 복사하세요</h2><textarea style="min-height:220px;margin-top:14px" readonly>${esc(t)}</textarea><div class="btns"><button class="btn" data-a="close">닫기</button></div>`);}}
window.gyeolImported=t=>{let d;try{d=JSON.parse(t);if(!Array.isArray(d.programs))throw 0;}catch{return toast('바른몸 백업 파일이 아닙니다. ‘파일로 저장’으로 만든 파일을 골라 주세요.');}
 const c=clean(d),ids=new Set(S.programs.map(p=>p.id));const add=c.programs.filter(p=>!ids.has(p.id));S.programs.push(...add);S.fav=[...new Set([...S.fav,...c.fav])];S.notes={...c.notes,...S.notes};if(!S.plan)S.plan=c.plan;save();closeOver();render(true);toast(`프로그램 ${add.length}개를 불러왔습니다`);};
window.gyeolMsg=toast;

/* ---- 동작 ---- */
const roleSheet=()=>sheet(`<h1 style="font-size:26px">누가 사용하나요?</h1><p style="margin-top:8px" class="mute">설정에서 언제든 바꿀 수 있습니다.</p><div class="role">${[['client','고객·회원','쉬운 말로 된 설명과 집에서 하는 운동'],['trainer','트레이너','해부학, 운동 심화, 선별 검사'],['pt','물리치료사','질환, Special test, 테크닉 전체']].map(([v,k,d])=>`<button data-a="role" data-v="${v}"><b>${k}</b><small>${d}</small></button>`).join('')}</div>`);
const ACT={...COACH,
 role:v=>{S.role=v;S.ok=true;save();closeOver();render(true);},cond:v=>{U.ct='f';go('c-'+v);},ct:v=>{U.ct=v;render(true);},et:v=>{U.et=v;render(true);},cr:v=>{U.cr=v;render();},
 flags:()=>go('flags'),test:v=>{const t=TESTS.find(x=>x.k===v);U.asec='test';U.ar=t.g;U.open=v;go('assess');setTimeout(()=>$('details[open]')?.scrollIntoView({block:'center'}),60);},
 phase:(v,b)=>{const c=CD(v),i=+b.dataset.i,p={id:uid(),name:`${c.k} ${i+1}단계`,goal:i?i>1?'hyper':'endure':'pain',memo:`단계 목표: ${c.ph[i][0]}\n다음 단계 기준: ${c.ph[i][1]}\n피할 것: ${c.no}`,made:Date.now(),items:[...(isC()||i>1?[]:c.te).map(([t,m])=>mkItem('t',t,m)),...c.ph[i][2].map(e=>mkItem('e',e,0,i?i>1?'hyper':'endure':'pain'))],logs:[]};S.programs.unshift(p);save();go('p-'+p.id);toast('프로그램을 만들었습니다');},
 hurt:()=>{stopTimer();const it=R.items[R.n];if(R.mode==='on'){R.mode='pause';}else if(R.mode!=='pause')R.mode='ready';$('.run').insertAdjacentHTML('beforeend',`<div class="sheet" style="position:fixed"><div role="dialog" aria-modal="true" style="color:var(--ink);max-width:720px;margin:auto auto 0"><h2 style="margin:0">어디가 아픈가요?</h2>${DEEP[it.id].p.map(acheHTML).join('')}<p style="margin-top:16px">날카로운 통증, 저림, 힘 빠짐이 있으면 이 운동은 건너뛰세요.</p><div class="btns h"><button class="btn sub" data-a="skip" style="background:var(--soft2);color:var(--wine)">이 운동 건너뛰기</button><button class="btn" data-a="resume">이어서 하기</button></div></div></div>`);},
 resume:()=>runView(),
 back:()=>{history.length>1?history.back():tab('map');},tab:v=>tab(v),muscle:v=>{U.mt='a';go('m-'+v);},
 tech:(v,b)=>{U.tm=b.dataset.m||'';go('t-'+v);},ex:v=>{U.et='h';go('e-'+v);},prog:v=>go('p-'+v),search:()=>{U.q='';go('find');},settings:()=>go('setup'),
 side:v=>{U.plate=v+(U.plate.endsWith('sup')?'sup':'deep');U.pick='';render(true);},layer:v=>{U.plate=(U.plate.startsWith('front')?'front':'back')+v;U.pick='';render(true);},
 reg:v=>{U.reg=v;setPick('');document.querySelectorAll('.home .chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));zoomTo(v);},names:(v,b)=>{U.names=!U.names;b.setAttribute('aria-pressed',U.names);placeTags();},pickn:(v,b)=>setPick(v,+b.dataset.s),
 mt:v=>{U.mt=v;render(true);},asec:v=>{U.asec=v;render();},ar:v=>{U.ar=v;render(true);},exr:v=>{U.exr=v;render();},exc:v=>{U.exc=v;render();},
 fav:v=>{S.fav=S.fav.includes(v)?S.fav.filter(x=>x!==v):[...S.fav,v];save();render(true);toast(S.fav.includes(v)?'즐겨찾기에 넣었습니다. 검색 화면 맨 위에 보입니다.':'즐겨찾기에서 뺐습니다');},
 theme:v=>{S.theme=v;save();theme();render(true);},
 timer:v=>openTimer(v),run:()=>{const p=cur();if(p)openRun(p);},act:runAct,skip:nextItem,endrun:()=>closeOver(),close:()=>{closeOver();render(true);},
 newprog:()=>progSheet(null),editprog:()=>progSheet(cur()),
 saveprog:()=>{const name=$('#pn').value.trim(),e=location.hash.startsWith('#p-')&&!pend?cur():null;if(!name){$('#pn').focus();return toast('이름을 적어 주세요');}
  if(e){Object.assign(e,{name,goal:$('#pg').value,memo:$('#pm').value});save();closeOver();render(true);return toast('저장했습니다');}
  const p={id:uid(),name,goal:$('#pg').value,memo:$('#pm').value,made:Date.now(),items:[],logs:[]};if(pend){p.items.push(mkItem(pend.t,pend.id,pend.m,p.goal));pend=null;}S.programs.unshift(p);save();closeOver();go('p-'+p.id);},
 delprog:()=>{const p=cur();sheet(`<h2 style="margin:0 0 8px">‘${esc(p.name)}’을(를) 삭제할까요?</h2><p>항목과 통증 기록이 함께 지워지며 되돌릴 수 없습니다.</p><div class="btns h"><button class="btn sub" data-a="close">취소</button><button class="btn" data-a="delyes">삭제</button></div>`);},
 delyes:()=>{const id=location.hash.slice(3);S.programs=S.programs.filter(p=>p.id!==id);save();closeOver();tab('prog');toast('삭제했습니다');},
 preset:v=>{const s=PRESETS[+v],p={id:uid(),name:s.k,goal:s.g,memo:'',made:Date.now(),items:[...(isC()?[]:s.te).map(([t,m])=>mkItem('t',t,m)),...s.ex.map(e=>mkItem('e',e,0,s.g))],logs:[]};S.programs.unshift(p);save();go('p-'+p.id);toast('프로그램을 만들었습니다');},
 add:(v,b)=>{pend={t:b.dataset.t,id:v,m:b.dataset.m};addSheet();},
 addto:v=>{const p=prog(v);p.items.push(mkItem(pend.t,pend.id,pend.m,p.goal));pend=null;save();closeOver();toast(`‘${p.name}’에 담았습니다`);},
 up:v=>move(+v,-1),down:v=>move(+v,1),del:v=>{const p=cur(),x=p.items.splice(+v,1)[0];save();render(true);toast(itemName(x)+' 항목을 뺐습니다');},
 log:()=>logSheet(),savelog:()=>{const p=cur();p.logs.push({at:Date.now(),pain:+$('#pain').value,note:$('#ln').value.trim()});save();closeOver();render(true);toast('기록했습니다');},
 share:()=>{const t=shareText(cur());N?N.share(t):copy(t,'프로그램 내용을 복사했습니다');},
 print:async()=>{const p=cur();$('#print').innerHTML=(`<h1>${esc(p.name)}</h1><p>목표: ${GOALS[p.goal].k}</p><table><tr><th></th><th>항목</th><th>횟수</th><th>요령</th></tr>${p.items.map(i=>`<tr><td>${i.t==='e'?thumb(i.id):''}</td><td><b>${itemName(i)}</b></td><td>${doseT(i)}</td><td>${i.t==='e'?E(i.id).cue.join('<br>'):T(i.id).sum}</td></tr>`).join('')}</table><p>통증이 심해지거나 저림, 어지럼이 생기면 멈추고 담당자에게 알려 주세요.</p>`).replaceAll(' loading="lazy"','');await Promise.all([...document.querySelectorAll('#print img')].map(i=>i.decode().catch(()=>0)));N?N.print(p.name):window.print();},
 export:()=>{const j=JSON.stringify({app:'gyeol',v:1,programs:S.programs,fav:S.fav,notes:S.notes,plan:S.plan},null,1);N?N.exportFile('bareunmom-backup.json',j):copy(j,'백업 내용을 복사했습니다. 메모장에 붙여 두세요.');},
 import:()=>{if(N)return N.importFile();sheet(`<h2 style="margin:0">백업 불러오기</h2><label for="imp">복사해 둔 백업 내용</label><textarea id="imp" style="min-height:180px"></textarea><div class="btns h"><button class="btn sub" data-a="close">취소</button><button class="btn" data-a="impyes">불러오기</button></div>`);},
 impyes:()=>window.gyeolImported($('#imp').value),
 wipe:()=>sheet(`<h2 style="margin:0 0 8px">모든 기록을 지울까요?</h2><p>프로그램 ${S.programs.length}개와 스케줄, 메모, 즐겨찾기가 지워지며 되돌릴 수 없습니다.</p><div class="btns h"><button class="btn sub" data-a="close">취소</button><button class="btn" data-a="wipeyes">모두 지우기</button></div>`),
 wipeyes:()=>{S=clean({ok:true,role:S.role,theme:S.theme});U.co=null;U.cq='';U.pd='';save();closeOver();render(true);toast('모두 지웠습니다');},
 agree:()=>{S.ok=true;save();S.role?closeOver():roleSheet();},
};
function move(i,d){const l=cur().items,j=i+d;if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];save();render(true);}
document.addEventListener('click',e=>{if(e.target.closest('.stage svg.body')){if(U.again&&U.pick)ACT.muscle(U.pick);return;}
 const b=e.target.closest('[data-a]');if(b&&!b.disabled)return ACT[b.dataset.a]?.(b.dataset.v,b);
 if(e.target.classList.contains('sheet')&&S.ok&&S.role){$('.run')?runView():closeOver();};});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='q'){U.q=t.value;$('#res').innerHTML=results();}
 if(t.dataset.note){S.notes[t.dataset.note]=t.value;save();}if(t.id==='pain')$('#pv').textContent=t.value;
 if(t.dataset.k&&t.value!==''){const it=cur().items[+t.dataset.i];it[t.dataset.k]=num(t.value,it[t.dataset.k],t.dataset.k==='s'||t.dataset.k==='r'?1:0,t.dataset.k==='s'?20:t.dataset.k==='r'?200:900);save();}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.k){t.value=cur().items[+t.dataset.i][t.dataset.k];}});
document.addEventListener('toggle',e=>{const d=e.target,k=d.dataset?.t;if(!k)return;const f=$('.tfig',d);if(!f)return;if(d.open&&SCT[k])f.innerHTML=fig3('t:'+k)+figSteps('t:'+k);else f.innerHTML='';figScan();},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')window.gyeolBack();});

const TABSF=()=>isC()?[['map','지도'],['coach','코치'],['cond','통증'],['ex','운동'],['prog','프로그램']]:[['map','지도'],['coach','코치'],['cond','질환'],['assess','평가'],['ex','운동'],['prog','프로그램']],ROOT={cond:vConds,coach:vCoach,plan:vPlan,map:vMap,assess:vAssess,tech:vTechs,ex:vExs,prog:vProgs};
const pos={};let prev='';
function render(keep){const h=location.hash.slice(1)||'map',v=$('#view'),k=h[1]==='-'?h[0]:'',id=h.slice(2);
 if(prev&&prev!==h)pos[prev]=v.scrollTop;const y=keep?v.scrollTop:0;
 const chipX=[...v.querySelectorAll('.chips')].map(c=>c.scrollLeft),same=prev===h;
 v.innerHTML=k?({c:vCond,m:vMuscle,t:vTech,e:vEx,p:vProg}[k]||vMap)(id):h==='find'?vSearch():h==='flags'?vFlags():h==='setup'?vSettings():(ROOT[h]||vMap)();
 const t=ROOT[h]?(h==='tech'?'ex':h==='plan'?'prog':h):!k&&!['find','setup','flags'].includes(h)?'map':'';
 $('#nav').innerHTML=TABSF().map(([a,n])=>`<button data-a="tab" data-v="${a}" ${a===t?'aria-current="page"':''}>${ic(a)}${n}</button>`).join('');$('#nav').classList.toggle('hide',!t);
 v.scrollTop=keep?y:(!same&&pos[h]&&ROOT[h]?pos[h]:0);if(same)v.querySelectorAll('.chips').forEach((c,i)=>c.scrollLeft=chipX[i]||0);
 if(h==='find'&&!same)$('#q').focus();prev=h;if($('.stage'))setPick(U.pick,U.pickSide);figScan();bars();}
addEventListener('hashchange',()=>{U.open=U.open&&location.hash==='#assess'?U.open:'';if($('#over').innerHTML&&S.ok&&S.role){stopTimer();$('#over').innerHTML='';N?.keepOn?.(false);}pend=null;render();});
theme();render();
if(S.ok&&!S.role)roleSheet();
if(!S.ok)sheet(`<h1 style="font-size:26px">시작하기 전에</h1><p style="margin-top:14px">${NOTICE}</p><p style="margin-top:12px">통증이나 저림, 어지럼이 생기면 바로 멈추고, 처음 보는 대상자는 ‘평가’의 위험 신호부터 확인하세요.</p><div class="btns"><button class="btn" data-a="agree">확인하고 시작</button></div>`);
