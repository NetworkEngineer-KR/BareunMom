/* 해부 도판. 그림(img/*.webp)과 구조별 영역(plates.js)은 tools/atlas 가 실제 인체 스캔(BodyParts3D)에서 만든다.
   좌표는 400 x 846, 몸 가운데가 x=200 */
const f1=v=>Math.round(v*10)/10;
/* 앱에 자세한 설명이 없는 구조. 눌렀을 때 이름만 알려 준다 */
const XN={x_infrahyoid:['목뿔아래근','Infrahyoid muscles'],x_suprahyoid:['목뿔위근','Suprahyoid muscles'],x_semispinalis:['반가시근','Semispinalis'],x_serrpost:['뒤톱니근','Serratus posterior'],x_coraco:['부리위팔근','Coracobrachialis'],x_subclavius:['빗장밑근','Subclavius'],x_intercostal:['갈비사이근','Intercostals'],x_supinator:['손뒤침근·네모엎침근','Supinator, pronator quadratus'],x_glutemin:['작은볼기근(소둔근)','Gluteus minimus'],x_deeprot:['깊은 엉덩관절 돌림근','Deep hip rotators'],x_vastusint:['중간넓은근(중간광근)','Vastus intermedius'],x_edl:['긴발가락폄근','Extensor digitorum longus'],x_fhl:['긴발가락굽힘근','Flexor digitorum / hallucis longus'],x_plantaris:['장딴지빗근(족척근)','Plantaris'],x_hand:['손 내재근','Intrinsic hand muscles'],x_foot:['발 내재근','Intrinsic foot muscles'],
 t_achilles:['아킬레스건','Calcaneal tendon'],t_itb:['장경인대(IT band)','Iliotibial tract'],t_alba:['백선','Linea alba'],t_tlf:['등허리근막(흉요근막)','Thoracolumbar fascia'],
 b_skull:['머리뼈','Skull'],b_clavicle:['빗장뼈(쇄골)','Clavicle'],b_scapula:['어깨뼈(견갑골)','Scapula'],b_sternum:['복장뼈(흉골)','Sternum'],b_ribs:['갈비뼈','Ribs'],b_cspine:['목뼈','Cervical vertebrae'],b_tspine:['등뼈','Thoracic vertebrae'],b_lspine:['허리뼈','Lumbar vertebrae'],b_sacrum:['엉치뼈(천골)','Sacrum'],b_pelvis:['골반뼈','Pelvis'],b_humerus:['위팔뼈','Humerus'],b_radius:['노뼈(요골)','Radius'],b_ulna:['자뼈(척골)','Ulna'],b_hand:['손뼈','Bones of the hand'],b_femur:['넙다리뼈(대퇴골)','Femur'],b_patella:['무릎뼈(슬개골)','Patella'],b_tibia:['정강뼈(경골)','Tibia'],b_fibula:['종아리뼈(비골)','Fibula'],b_foot:['발뼈','Bones of the foot'],b_disc:['척추 원반','Intervertebral disc']};
const isMus=id=>!/^[xbt]_/.test(id);
const polyArea=p=>{let a=0;for(let i=0,n=p.length;i<n;i+=2){const j=(i+2)%n;a+=p[i]*p[j+1]-p[j]*p[i+1];}return Math.abs(a/2);};
const PL={};
for(const k in PLATES)PL[k]=PLATES[k].map(([id,sd,ps,a,area])=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,d='',h='';const ar=ps.map(polyArea),mx=Math.max(...ar);ps.forEach((p,j)=>{let q='';/* 다른 근육 사이로 비치는 부스러기는 누를 수만 있고 강조하지 않는다 */const big=ar[j]>mx*.09||ar[j]>60;for(let i=0;i<p.length;i+=2){const x=p[i],y=p[i+1];q+=(i?'L':'M')+x+','+y;if(big){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}d+=q+'Z';if(big)h+=q+'Z';});return {id,s:a[0]>=200?1:-1,d,h,a,area,box:[x0,y0,x1,y1]};});
/* 근육이 가장 잘 보이는 도판. 고른 것이 있으면 그것을 쓴다 */
const HOME_OVERRIDE={temporalis:'frontdeep',masseter:'frontdeep',adductors:'frontdeep',serratus:'frontdeep',erector:'backdeep',iliopsoas:'frontdeep',brachialis:'frontdeep',infraspinatus:'backdeep',teresminor:'backdeep',teresmajor:'backdeep',triceps:'backsup',uppertrap:'backsup',scalenes:'frontdeep',tibpost:'backdeep',deltoid:'frontsup',glutemed:'backdeep',ql:'backdeep',subscapularis:'frontdeep',vastuslat:'frontsup',semis:'backsup',wristext:'backsup',soleus:'backsup',tibant:'frontsup',bicepsfem:'backsup'};
const SEEN={};for(const k in PL)for(const s of PL[k])(SEEN[s.id]=SEEN[s.id]||{})[k]=(SEEN[s.id][k]||0)+s.area;
/* 이 도판에서 얼마나 제대로 보이는지 0~1 */
const shown=(id,plate)=>{const a=SEEN[id]||{};return (a[plate]||0)/Math.max(1,...Object.values(a));};
const HOMES={};function whereIs(id){if(id in HOMES)return HOMES[id];const n=k=>(SEEN[id]||{})[k]||0,o=HOME_OVERRIDE[id];return HOMES[id]=o&&n(o)?o:Object.keys(PL).filter(n).sort((a,b)=>n(b)-n(a))[0];}
const uni=l=>l.reduce((b,s)=>[Math.min(b[0],s.box[0]),Math.min(b[1],s.box[1]),Math.max(b[2],s.box[2]),Math.max(b[3],s.box[3])],[1e9,1e9,-1e9,-1e9]);
function boxOf(id,plate){return uni(PL[plate].filter(s=>s.id===id));}
/* 이름표를 붙일 자리: 그 근육이 가장 넓게 보이는 곳. s: 화면 오른쪽 1, 왼쪽 -1 */
function anchorOf(id,plate,s=0){const l=PL[plate].filter(x=>x.id===id&&(!s||x.s===s)).sort((a,b)=>b.a[2]-a.a[2]);return l[0]?l[0].a:s?anchorOf(id,plate):null;}
const im=(plate,c='')=>`<image href="img/${plate}.webp" width="400" height="846" ${c}/>`;
function hotLayer(id,plate){const L=PL[plate].filter(s=>s.id===id),d=L.map(s=>s.h).join('');return `<clipPath id="hotc"><path d="${d}"/></clipPath>${im(plate,'clip-path="url(#hotc)"')}<path class="glow" d="${d}"/>`;}
let svgSeq=0;
/* plate: frontsup 등 / on: 강조할 근육 / vb: viewBox / tap: 선택 가능 */
function bodySVG(plate,{on=[],vb='0 0 400 846',tap=false,label='인체 근육 지도',cls=''}={}){
 const u='b'+(svgSeq++),set=new Set(on),d=PL[plate].filter(s=>set.has(s.id)).map(s=>s.h).join('');
 return `<svg class="body ${cls} ${tap?'tap':''}" viewBox="${vb}" role="img" aria-label="${label}">${tap?`${im(plate,'class="base"')}<g class="hot"></g>${PL[plate].map(s=>`<path class="mu" data-m="${s.id}" data-s="${s.s}" d="${s.d}"/>`).join('')}`:d?`<defs><clipPath id="${u}"><path d="${d}"/></clipPath></defs>${im(plate,'class="dim"')}${im(plate,`clip-path="url(#${u})"`)}<path class="glow" d="${d}"/>`:im(plate)}</svg>`;}
/* 근육 하나를 크게 보여주는 viewBox. ratio = 가로/세로 */
function focusBox(id,plate,ratio=1.5,pad=1.5){const L=PL[plate].filter(s=>s.id===id);if(!L.length)return '0 0 400 846';
 let b=uni(L);const g=[1,-1].map(k=>uni(L.filter(s=>s.s===k))).filter(x=>x[0]<1e8);/* 좌우가 멀리 떨어져 있으면 더 넓게 보이는 쪽만 */if(g.length>1&&g[0][0]-g[1][2]>34){const ar=k=>L.filter(s=>s.s===k).reduce((a,s)=>a+s.area,0);b=ar(1)>=ar(-1)*.8?g[0]:g[1];}
 const H=Math.max((b[3]-b[1])*pad,(b[2]-b[0])*pad/ratio,110),W=H*ratio;return [(b[0]+b[2]-W)/2,(b[1]+b[3]-H)/2,W,H].map(f1).join(' ');}
function regionBox(ids,pl){const b=uni(PL[pl].filter(s=>ids.includes(s.id)));if(b[0]>1e8)return '0 0 400 846';const h=Math.max(b[3]-b[1]+50,(b[2]-b[0]+40)*1.25),w=h*.8;return [(b[0]+b[2]-w)/2,(b[1]+b[3]-h)/2,w,h].map(f1).join(' ');}
/* 고른 근육들이 가장 잘 보이는 도판 */
function bestPlate(ids){const sc=p=>ids.reduce((a,id,i)=>a+Math.min(1,shown(id,p)*1.6)*(i?1:1.4)+(whereIs(id)===p?.5:0),0);return Object.keys(PL).sort((a,b)=>sc(b)-sc(a))[0];}
/* 근육들을 한두 장의 도판에 나눠 모두 보여 준다 */
function miniPlates(ids,label){const a=bestPlate(ids),rest=ids.filter(i=>shown(i,a)<.12),b=rest.length?bestPlate(rest):'';return [a,b].filter(Boolean).map(p=>{const on=ids.filter(i=>shown(i,p)>=.12);return bodySVG(p,{on,vb:regionBox(on,p),label});});}
