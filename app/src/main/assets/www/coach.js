/* 코치: 사용자가 쓴 문장을 기기 안에서 해석해 운동을 추천하고 주간 스케줄을 만든다. 문장은 저장하거나 전송하지 않는다. */

/* ---------- 몸만들기용 추가 운동 ---------- */
const NEWEX=[
['wallpush','벽 푸시업','Wall push-up','shoulder',[3,12,0,45],['pecmajor','triceps','serratus'],['몸을 널빤지처럼 곧게','가슴이 벽에 가까워질 때까지 천천히'],'엉덩이가 뒤로 빠진다','벽에 더 가까이 서기','책상이나 벤치에 손 짚기',[279,278,352,352,352,352,99,99,20,99,99,20],[290,288,40,300,40,300,110,110,30,110,110,30],{pr:'wall'},
 '팔꿈치를 펴며 대흉근과 삼두근이 몸을 밀고 전거근이 견갑골을 붙잡습니다.',[['손목','체중이 손목에 실립니다.','벽을 짚은 손끝을 조금 바깥으로 돌립니다.'],['어깨 앞','팔꿈치가 너무 벌어집니다.','팔꿈치를 몸통에서 45도로 둡니다.']],'손목 급성 통증','가슴과 팔 힘을 기르는 첫 단계입니다.'],
['pushup','푸시업','Push-up','shoulder',[3,10,0,75],['pecmajor','triceps','deltoid','serratus'],['머리부터 뒤꿈치까지 한 줄','팔꿈치는 몸통에서 45도'],'허리가 처지고 턱이 먼저 내려간다','무릎 대고 또는 벤치에 손 짚기','발을 올리거나 템포 3초',[344,340,90,90,90,90,163,163,100,163,163,100],[352,346,140,48,140,48,171,171,100,171,171,100],{},
 '대흉근과 삼두근이 밀고 복근이 요추가 처지지 않게 버팁니다.',[['어깨 앞','팔꿈치가 90도로 벌어지고 깊이가 과합니다.','손을 조금 좁히고 벤치에서 합니다.'],['손목','젖힘이 큽니다.','주먹이나 푸시업 바를 씁니다.'],['허리','복부 힘이 풀렸습니다.','무릎을 대고 엉덩이를 조입니다.']],'어깨 앞쪽 불안정, 손목 염좌','기구 없이 가슴과 팔을 키웁니다.'],
['plank','플랭크','Forearm plank','trunk',[3,1,30,45],['transversus','rectusabd','obliques'],['팔꿈치는 어깨 바로 아래','엉덩이를 조이고 갈비뼈를 내린다'],'허리가 꺾이거나 엉덩이가 솟는다','무릎 대고','시간보다 자세, 발 하나 들기',[353,348,90,0,90,0,170,170,100,170,170,100],[347,344,90,0,90,0,167,167,100,167,167,100],{},
 '복직근과 복횡근, 복사근이 함께 요추 신전을 막습니다.',[['허리','골반이 앞으로 기울어 요추가 처집니다.','꼬리뼈를 말고 20초로 줄입니다.'],['어깨','바닥에 매달립니다.','팔꿈치로 바닥을 밀어냅니다.']],'조절되지 않는 고혈압, 급성 허리 통증','몸통 전체를 단단하게 만듭니다.'],
['dbbench','덤벨 벤치프레스','Dumbbell bench press','shoulder',[3,10,0,90],['pecmajor','triceps','deltoid'],['견갑골을 모아 벤치에 붙인다','손목은 팔꿈치 바로 위'],'팔꿈치를 어깨 높이로 벌린다','바닥에서 하는 플로어 프레스','무게를 조금씩 늘리기',[180,180,40,270,40,270,8,90,0,8,90,0],[180,180,270,270,270,270,8,90,0,8,90,0],{pr:'bench',db:1},
 '대흉근이 상완을 안으로 모으며 밀고 삼두근이 팔꿈치를 폅니다.',[['어깨 앞','바닥 위치에서 상완이 몸통보다 많이 내려갑니다.','바닥에 누워 깊이를 제한합니다.'],['손목','손목이 젖혀집니다.','덤벨을 손바닥 아래쪽으로 받칩니다.']],'어깨 앞쪽 탈구 이력','가슴을 두껍게 만드는 대표 운동입니다.'],
['ohp','덤벨 숄더프레스','Overhead press','shoulder',[3,10,0,90],['deltoid','triceps','uppertrap'],['갈비뼈를 내리고 곧게 민다','팔은 약간 앞쪽 각도'],'허리를 젖혀 밀어 올린다','한 팔씩 또는 앉아서','무게 증가, 하강 3초',[270,272,55,285,55,285,90,90,0,90,90,0],[270,272,274,272,274,272,90,90,0,90,90,0],{db:1},
 '삼각근이 팔을 올리고 전거근과 승모근이 견갑골을 위로 돌립니다.',[['어깨 위','견갑골이 덜 돌거나 무게가 큽니다.','무게를 줄이고 월 슬라이드를 먼저 합니다.'],['허리','흉추와 어깨 범위가 부족해 요추를 젖힙니다.','앉아서 등을 받치고 합니다.']],'능동 거상이 어려운 어깨 통증','어깨를 넓고 둥글게 만듭니다.'],
['latraise','사이드 레터럴 레이즈','Lateral raise','shoulder',[3,12,0,60],['deltoid','supraspinatus'],['팔꿈치를 살짝 굽혀 옆 앞쪽으로','어깨 높이까지만'],'몸을 흔들어 올린다','무게 없이','가벼운 무게로 반복 늘리기',[270,270,78,88,102,92,86,90,0,94,90,180],[270,270,355,350,185,190,86,90,0,94,90,180],{f:1,db:1},
 '삼각근 중간 섬유가 팔을 벌리고 극상근이 골두를 붙잡습니다.',[['어깨 가쪽','어깨 높이 위로 올려 힘줄 부하가 커집니다.','70도에서 멈추고 무게를 줄입니다.'],['목','승모근이 먼저 으쓱합니다.','손을 멀리 밀어낸다고 생각합니다.']],'어깨 통증호가 있는 경우','어깨 옆 라인을 만듭니다.'],
['latpull','랫풀다운','Lat pulldown','trunk',[3,10,0,90],['lats','biceps','lowertrap'],['가슴을 바 쪽으로','팔꿈치를 옆구리로 내린다'],'몸을 뒤로 눕혀 반동을 쓴다','밴드로 당기기','턱걸이 보조',[272,274,288,280,288,280,0,90,0,0,90,0],[264,272,105,292,105,292,0,90,0,0,90,0],{pr:'lat'},
 '광배근이 상완을 끌어내리고 하부 승모근이 견갑골을 내립니다.',[['어깨 앞','목 뒤로 당기거나 어깨가 앞으로 말립니다.','바를 쇄골 앞으로 당깁니다.'],['팔꿈치 안쪽','손으로 세게 쥡니다.','무게를 줄이고 팔꿈치로 당깁니다.']],'어깨 불안정(머리 뒤 당기기 금지)','넓은 등을 만드는 운동입니다.'],
['bentrow','덤벨 로우','Bent-over dumbbell row','trunk',[3,10,0,90],['lats','rhomboids','midtrap','biceps'],['엉덩이를 접고 등은 길게','팔꿈치를 골반 쪽으로'],'허리를 말고 몸을 흔든다','벤치에 가슴 대고','하강 3초',[334,328,90,90,90,90,106,82,0,106,82,0],[334,328,175,92,175,92,106,82,0,106,82,0],{db:1},
 '광배근과 능형근이 당기고 척추기립근이 몸통을 지탱합니다.',[['허리','숙인 자세로 버티는 힘이 부족합니다.','벤치에 손이나 가슴을 받칩니다.'],['목','고개를 들어 봅니다.','시선을 바닥 1m 앞에 둡니다.']],'급성 허리 통증','등을 두껍게 만듭니다.'],
['deadlift','데드리프트','Deadlift','thigh',[3,6,0,120],['glutemax','bicepsfem','erector','lats'],['무게를 정강이에 가깝게','바닥을 밀어내듯 일어선다'],'허리가 둥글게 말린다','높은 받침에서 시작','무게를 조금씩 늘리기',[326,318,94,94,94,94,148,72,0,148,72,0],[270,272,90,88,90,88,90,90,0,90,90,0],{db:1},
 '대둔근과 햄스트링이 고관절을 펴고 척추기립근과 광배근이 몸통을 고정합니다.',[['허리','무게가 멀거나 허리가 말렸습니다.','무게를 줄이고 받침 위에서 시작합니다.'],['손','쥐는 힘이 먼저 지칩니다.','세트를 나눕니다.']],'급성 허리 통증, 골다공증성 골절','엉덩이와 등 전체의 힘을 기릅니다.'],
['slbridge','한 발 브리지','Single-leg bridge','hip',[3,10,2,60],['glutemax','bicepsfem','glutemed'],['골반을 수평으로','뒤꿈치로 민다'],'골반이 한쪽으로 떨어진다','두 발 브리지','발을 의자에 올리기',[180,180,2,2,2,2,308,62,0,340,340,270],[157,178,24,3,24,3,337,82,0,337,337,270],{},
 '한쪽 대둔근이 고관절을 펴고 중둔근이 골반 회전을 막습니다.',[['허벅지 뒤 쥐','햄스트링이 대신합니다.','발을 엉덩이 쪽으로 당깁니다.'],['허리','골반이 돌아갑니다.','두 발로 돌아갑니다.']],'급성 허리 통증','기구 없이 엉덩이를 강하게 만듭니다.'],
['lunge','런지','Forward lunge','thigh',[3,10,0,75],['vastuslat','vastusmed','glutemax','adductors'],['한 걸음 크게, 몸통은 곧게','앞발 뒤꿈치로 밀고 돌아온다'],'앞 무릎이 안으로 꺾인다','제자리 스플릿 스쿼트','덤벨 들기',[270,272,92,85,92,85,88,90,0,92,92,0],[272,273,92,85,92,85,2,94,0,92,172,60],{},
 '앞다리 대퇴사두근이 몸을 멈추고 대둔근이 밀어 올립니다.',[['앞 무릎','보폭이 짧아 무릎이 앞으로 많이 나갑니다.','보폭을 늘리거나 뒤로 내딛는 런지로 바꿉니다.'],['중심 잃음','발을 일자로 놓았습니다.','발을 골반 너비로 둡니다.']],'무릎 부종, 균형 장애','다리와 엉덩이를 한쪽씩 키웁니다.'],
['climber','마운틴 클라이머','Mountain climber','trunk',[3,1,30,40],['transversus','iliopsoas','rectusabd'],['엉덩이 높이를 유지','무릎을 번갈아 가슴으로'],'엉덩이가 위아래로 튄다','손을 벤치에 짚고 천천히','속도 높이기',[344,340,90,90,90,90,163,163,100,163,163,100],[344,340,90,90,90,90,62,150,130,163,163,100],{pin2:1},
 '복근이 몸통을 고정한 채 장요근이 무릎을 당겨 심박을 올립니다.',[['손목','오래 체중을 받습니다.','벤치에 손을 짚습니다.'],['허리','속도가 빨라 골반이 흔들립니다.','한 번씩 멈추며 합니다.']],'손목 통증, 조절되지 않는 심장·혈압 질환','짧은 시간에 숨을 차게 만드는 전신 운동입니다.'],
['jack','점핑잭','Jumping jack','leg',[3,1,40,40],['gastroc','deltoid','glutemed'],['무릎을 살짝 굽혀 부드럽게 착지','팔은 편한 높이까지'],'쿵쿵 소리 나게 착지한다','뛰지 않고 한 발씩 벌리기','시간 늘리기',[270,270,78,86,102,94,86,90,0,94,90,180],[270,270,300,285,240,255,66,72,0,114,108,180],{f:1},
 '종아리와 엉덩이 옆 근육이 반복 충격을 흡수하며 심박을 올립니다.',[['무릎·발목','착지 충격이 쌓입니다.','뛰지 않는 스텝 잭으로 바꿉니다.'],['골반 바닥 불편','복압이 갑자기 오릅니다.','저충격 걷기로 바꿉니다.']],'무릎·발목 급성 통증, 임신','집에서 하는 쉬운 유산소입니다.'],
['march','제자리 걷기','Marching in place','leg',[3,1,60,30],['iliopsoas','glutemed','gastroc'],['무릎을 골반 쪽으로 번갈아','팔을 크게 흔든다'],'몸이 뒤로 젖혀진다','의자 잡고 하기','속도와 높이 올리기',[270,272,110,95,60,40,90,90,0,90,90,0],[270,272,60,40,110,95,12,95,10,90,90,0],{},
 '한 발로 설 때 중둔근이 골반을 받치고 장요근이 다리를 듭니다.',[['고관절 앞','무릎을 너무 높이 듭니다.','높이를 낮춥니다.']],'어지럼, 낙상 위험','충격이 적어 누구나 할 수 있는 유산소입니다.'],
];
for(const [id,k,e,r,d,t,cue,err,dn,up,a,b,o,w,p,x,z] of NEWEX){EXERCISES.push({id,k,e,c:'근력',r,d,t,cue,err,dn,up,a,b,...o});DEEP[id]={w,p,x,z};}

/* ---------- 스케줄 재료 ---------- */
/* 움직임 패턴별 후보 [운동, 필요한 기구, 최소 수준] 뒤로 갈수록 어렵거나 부하가 크다 */
const POOL={
 squat:[['sitstand','',1],['squat','',1],['lunge','',2],['splitsquat','db',2]],
 hinge:[['bridge','',1],['slbridge','',2],['rdl','db',1],['deadlift','gym',2]],
 push:[['wallpush','',1],['pushup','',2],['dbbench','gym',1]],
 vpush:[['pushplus','',1],['ohp','db',1]],
 pull:[['pronet','',1],['row','band',1],['bentrow','db',1],['latpull','gym',1]],
 rear:[['lowertrapy','',1],['scapretract','band',1],['erband','band',1]],
 side:[['scaption','',1],['latraise','db',1]],
 bi:[['curl','db',1]],tri:[['pushup','',2],['tricepsext','db',1]],
 glute:[['clam','',1],['sideabd','',1],['monster','band',1]],
 core:[['deadbug','',1],['plank','',1],['sideplank','',1],['curlup','',1],['birddog','',1]],
 calf:[['calfraise','',1]],
 cardio:[['march','',1],['jack','',1],['climber','',2]],
 stretch:[['hipflexstretch','',1],['pecdoor','',1],['hamstretch','',1],['latstretch','',1],['calfstretch','',1],['fig4','',1],['catcow','',1],['levstretch','',1]],
};
const KIT={none:['','없음 (맨몸)'],band:['band','밴드'],db:['db','덤벨'],gym:['gym','헬스장']};
const HAS={none:[''],band:['','band'],db:['','band','db'],gym:['','band','db','gym']};
const PLANGOAL={hyper:'근육 만들기',fat:'체지방 줄이기',strength:'힘 기르기',fit:'체력 기르기',mobility:'유연성·자세'};
const FOCUS={glute:['엉덩이',['hinge','glute']],leg:['하체',['squat','hinge']],chest:['가슴',['push','push']],back:['등',['pull','rear']],shoulder:['어깨',['vpush','side']],arm:['팔',['bi','tri']],core:['복근',['core','core']]};
const DAYSET={1:[3],2:[1,4],3:[1,3,5],4:[1,2,4,5],5:[1,2,3,4,5],6:[1,2,3,4,5,6]};
const DOW=['일','월','화','수','목','금','토'];
/* 아픈 부위가 있을 때 빼는 운동 */
const AVOID={neck:['ohp','latraise'],shoulder:['ohp','latraise','dbbench','pushup','latpull','pushplus','scaption','jack'],arm:['curl','pushup','climber','bentrow','deadlift','plank'],back:['deadlift','bentrow','rdl','climber','jack'],hip:['lunge','splitsquat','deadlift','climber','jack','fig4'],knee:['lunge','splitsquat','jack','climber','squat'],leg:['jack','lunge','climber','calfraise']};

/* ---------- 문장 해석 ---------- */
/* 질환 단서: b 부위 말(하나는 있어야 함), w 특징 말 */
const CLUE={
 neckpain:{b:/목|승모|뒷덜미|담/,w:/뻐근|뻣뻣|결[리려]|담|안 돌아|돌리|거북|일자목|자고|모니터|컴퓨터|핸드폰|휴대폰/},
 cradic:{b:/목/,w:/팔.{0,8}(저리|저려|찌릿|전기)|손.{0,6}(저리|저려)|디스크|젖히/},
 cgh:{b:/머리|두통|관자|뒤통수/,w:/목|한쪽|뒤통수|눈/},
 tos:{b:/팔|손|목/,w:/들면.{0,8}저|올리면.{0,8}저|무겁|차갑/},
 rcrsp:{b:/어깨/,w:/올릴|올리면|들 때|들면|옆으로|누우면|눕|밤|회전근|충돌|뒤로|운동/},
 frozen:{b:/어깨/,w:/안 올라|못 올|굳|오십견|머리 빗|등 뒤|옷 입|점점/},
 instab:{b:/어깨/,w:/빠[지질진져]|탈구|덜컹|불안/},
 acj:{b:/어깨/,w:/꼭대기|넘어[지져]|쇄골/},
 lateralelbow:{b:/팔꿈치|엘보/,w:/바깥|가쪽|테니스|컵|쥐|들 때|들면|비틀|짜/},
 medialelbow:{b:/팔꿈치|엘보/,w:/안쪽|골프|당기|던지/},
 cts:{b:/손목|손가락|손/,w:/저리|저려|밤|손목터널|엄지|타자|키보드/},
 dequervain:{b:/손목|엄지/,w:/엄지|아기|건초염|핸드폰/},
 lbp:{b:/허리|요통/,w:/뻐근|뻣뻣|오래 앉|앉|숙이|삐끗|아침|무거운/},
 lradic:{b:/허리|엉덩이|다리/,w:/다리.{0,8}(저리|저려|당기|뻗|내려)|디스크|기침|발.{0,6}저|방사/},
 stenosis:{b:/허리|다리/,w:/걸으면|걷다|협착|쉬면|앉으면 (편|괜)/},
 spondy:{b:/허리/,w:/젖히|뒤로|분리증|전방전위/},
 gtps:{b:/골반|엉덩이|고관절/,w:/옆|누우면|눕|다리 꼬|계단/},
 hipoa:{b:/고관절|사타구니|골반/,w:/양말|관절염|절뚝|아침|오래 걸/},
 fai:{b:/고관절|사타구니|골반/,w:/찝|집[히혀]|깊이|스쿼트|쪼그/},
 sij:{b:/골반|꼬리뼈|엉치|천장관절/,w:/한쪽|돌아눕|임신|출산|엉치/},
 deepglute:{b:/엉덩이|엉치/,w:/앉으면|오래 앉|이상근|다리.{0,6}저|깊/},
 pfp:{b:/무릎/,w:/계단|내려|앞|스쿼트|앉았다|오래 앉|영화/},
 kneeoa:{b:/무릎/,w:/관절염|퇴행|붓|부어|나이|시큰|아침|6\d세|7\d세|60대|70대|어머니|아버지|할머니/},
 patellar:{b:/무릎/,w:/점프|농구|배구|착지|아래쪽/},
 acl:{b:/무릎/,w:/뚝|꺾|십자인대|불안정/},
 meniscus:{b:/무릎/,w:/쪼그|비틀|걸리|걸려|잠[기겨]|연골|안쪽/},
 itb:{b:/무릎/,w:/바깥|가쪽|달리|러닝|뛰/},
 hamstring:{b:/허벅지|햄스트링/,w:/뒤|뛰|달리|찢|당기|햄스트링/},
 ankle:{b:/발목/,w:/삐|삔|접질|꺾|붓|염좌|자주/},
 achilles:{b:/아킬레스|발목 뒤|뒤꿈치 위|발꿈치 위/,w:/아침|달리|뛰|아킬레스/},
 plantarf:{b:/발바닥|뒤꿈치|발꿈치|족저/,w:/아침|첫 ?걸음|첫 ?발|오래 서|족저|디딜/},
 mtss:{b:/정강이|종아리 안/,w:/달리|뛰|러닝|안쪽/},
};
const AREA={neck:/목|승모|머리|두통|뒤통수|담/,shoulder:/어깨|날개|견갑/,arm:/팔꿈치|손목|손|팔|엄지|엘보/,back:/허리|요통|등이|등 |등쪽|등이|등허리/,hip:/골반|고관절|엉덩이|사타구니|엉치|꼬리뼈/,knee:/무릎|허벅지|햄스트링|도가니/,leg:/발목|발바닥|뒤꿈치|발꿈치|종아리|정강이|아킬레스|족저|발이|발등/};
const AREAK={neck:'목·머리',shoulder:'어깨',arm:'팔꿈치·손',back:'허리·등',hip:'골반·고관절',knee:'무릎·허벅지',leg:'발목·발·종아리'};
/* 질환으로 좁히지 못할 때 쓰는 기본 추천 */
const GENERAL={neck:['chintuck','levstretch','breath'],shoulder:['pendulum','scapretract','erband'],arm:['wristflexstretch','scapretract','wristecc'],back:['catcow','breath','birddog'],hip:['bridge','clam','fig4'],knee:['slr','bridge','clam'],leg:['calfstretch','soleusraise','balance']};
const AREAREG={neck:'neck',shoulder:'shoulder',arm:'arm',back:'trunk',hip:'hip',knee:'thigh',leg:'leg'};
/* 부위별로 먼저 묻는 위험 신호 */
const ASK={all:['쉬어도 줄지 않는 심한 통증이나 밤에 깨는 통증','열이 나거나 이유 없이 체중이 줄었다','점점 힘이 빠지거나 감각이 없다','크게 넘어지거나 부딪힌 뒤 생겼다'],
 neck:['어지럼, 물체가 둘로 보임, 발음이 어눌함','양손이 둔하고 걸음이 휘청거린다'],back:['소변이 안 나오거나 새고, 안장 닿는 부위가 무디다'],leg:['종아리 한쪽이 붓고 뜨겁다','다친 뒤 네 걸음도 못 걷는다'],knee:['무릎이 잠겨 펴지지 않거나 뜨겁고 심하게 붓는다'],shoulder:['가슴이 답답하거나 식은땀이 함께 난다','팔이 전혀 안 올라간다'],arm:['손가락 힘이 빠지거나 색이 변했다'],hip:['체중을 실을 수 없다']};
const RX={
 crisis:/죽고 ?싶|자살|자해|살기 ?싫|사라지고 ?싶|삶을 끝|죽어 ?버리/,
 eating:/굶|단식|폭식|먹고 ?토|먹토|토하|안 ?먹고|씹뱉|변비약|이뇨제|거식|절식|(하루|일일) ?\d{2,3} ?칼로리/,
 fast:/(하루|일주일|1주|한 ?주|이틀|사흘|3일|열흘|10일|보름|2주)[^.]{0,12}([3-9]|\d{2})\s?(kg|키로|킬로)/i,
 drug:/스테로이드|아나볼릭|약물 ?사용|성장호르몬|펩타이드|로이더/,
 emer:/흉통|(가슴|명치).{0,8}(아프|아파|통증|답답|조이|조여|쥐어|뻐근).{0,20}(식은땀|숨|턱|왼팔|갑자기)|식은땀|한쪽.{0,6}마비|말이.{0,4}어눌|얼굴.{0,6}(처지|마비)|벼락|의식.{0,4}(잃|없)|기절|실신|(소변|대변|오줌).{0,8}(안 ?나|못 ?|새|지[리려])|안장.{0,6}(감각|무뎌|저)|종아리.{0,14}(숨|붓고.{0,6}(뜨|열))/,
 chest:/가슴.{0,6}(아프|아파|통증|답답|조이|조여)/,
 clinic:/골절|부러|뼈가 ?(튀|보)|고열|열이 ?나|체중이.{0,6}(빠|줄)|암 ?(수술|치료|환자|병력|진단)|힘이.{0,4}(안 ?들어|빠[져지진])|감각이.{0,4}(없|안)|안 ?펴[져지]|잠[겨기]서|네 ?걸음|못 ?걷|걸을 ?수 ?없|뚝 ?소리|탈구|빠졌/,
 trauma:/넘어[지져졌]|부딪|교통사고|사고로|삐었|삐끗|접질|떨어져서/,
 preg:/임신|임산부|출산/,
 minor:/초등학생|중학생|고등학생|(^|[^\d])1[0-7] ?(살|세)(?!\d)/,
 heart:/고혈압|심장|협심증|부정맥|당뇨|뇌졸중|심근/,
 pain:/아프|아파|아픈|아픔|통증|쑤[시셔]|결[리려린]|저리|저려|저림|뻐근|뻣뻣|시큰|찌릿|당[겨기긴]|불편|욱신|콕콕|붓|부었|삐었|삐끗|접질|삔|굳[어었은]|디스크|오십견|관절염|염좌|협착|두통|거북목|건초염|엘보|안 ?올라|안 ?돌아/,
 goal:/몸 ?만들|몸짱|근육|벌크|근성장|다이어트|살 ?(을|도|좀)? ?빼|살 ?빠|감량|체지방|(kg|키로|킬로) ?.{0,4}(빼|감량|줄)|운동 ?(을 |좀 )?(하고 ?싶|시작|추천)|체력|스태미나|근력|힘 ?(을 )?(기|키)|힙업|식스팩|복근|어깨 ?(를 )?(넓|키)|어깨깡패|탄탄|바디프로필|바프|스케줄|스케쥴|루틴|운동 ?(계획|프로그램)|유연|헬스|주 ?\d ?[회번일]|매일/,
};
const HN={한:1,하루:1,두:2,이틀:2,세:3,사흘:3,네:4,나흘:4,다섯:5,여섯:6,일곱:7};
function readPrompt(raw){
 const t=' '+String(raw||'').replace(/\s+/g,' ').trim()+' ',o={raw:t.trim(),areas:[],conds:[],flags:[]};
 for(const k of ['crisis','eating','fast','drug','emer','clinic','trauma','preg','minor','heart'])if(RX[k].test(t))o[k]=true;
 /* '무릎은 괜찮고', '허리 말고' 처럼 아니라고 한 부위는 뺀다 */
 const s=t.replace(/[가-힣]+[은는이가도]? ?(말고|제외|안 ?아[프파픈]|괜찮[고은아]|문제 ?없)[가-힣]*/g,' ');
 const body=s.replace(/(가슴|어깨|등|팔|하체|엉덩이|허벅지|복근|상체|다리)[을를도이가]? ?(근육|키우|키워|넓|만들|업|집중|위주|운동|깡패|탄탄)/g,' ');
 o.pain=RX.pain.test(s);o.goalish=RX.goal.test(s);
 const clean=body.replace(/손목/g,'손').replace(/발목/g,'발').replace(/목(표|요일|적|욕)/g,' ').replace(/부담|담당/g,' ');
 if(o.pain){
  if(RX.chest.test(body)&&!/가슴 ?운동|벤치|푸시업|근육통/.test(s))o.emer=true;
  for(const a in AREA){const src=a==='neck'?clean:body;if(AREA[a].test(src))o.areas.push(a);}
  if(/발목|발바닥|발꿈치/.test(body))o.areas=o.areas.filter(a=>a!=='arm'||/팔|손/.test(body));
  if(/머리/.test(body)&&/머리 ?(빗|감)/.test(body))o.areas=o.areas.filter(a=>a!=='neck'||/목/.test(clean));
  for(const id in CLUE){const {b,w}=CLUE[id],src=['neckpain','cradic','cgh','tos'].includes(id)?clean:body;if(!b.test(src))continue;const g=new RegExp(w.source,'g'),n=new Set(src.match(g)||[]).size;const named=CD(id).k.split(/[ ()·]/).some(x=>x.length>2&&!b.test(x)&&body.includes(x));if(n||named)o.conds.push([id,n+(named?3:0)+(['cradic','lradic'].includes(id)?.5:0)]);}
  o.conds=o.conds.sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  if(/neck|shoulder/.test(o.areas.join())&&!/팔꿈치|손목|엄지|손가락/.test(body))o.areas=o.areas.filter(a=>a!=='arm');
  if(!o.areas.length&&o.conds.length)o.areas=[Object.keys(AREAREG).find(a=>AREAREG[a]===CD(o.conds[0]).r)];
 }
 const num=(re)=>{const m=t.match(re);return m?(+m[1]||HN[m[1]]||0):0;};
 const p=t.match(/(?:통증|아픔|점수)[^\d]{0,6}(10|\d)|(10|\d) ?점|(10|\d) ?\/ ?10/);o.score=p?+(p[1]??p[2]??p[3]):null;
 if(o.score===null&&/너무 아|엄청|심하게|극심|못 ?참|죽겠/.test(t))o.score=7;
 let d=num(/(?:주|일주일에?|한 ?주에?|매주) ?(\d|한|두|세|네|다섯|여섯|일곱) ?(?:회|번|일|차례)/)||num(/(\d) ?일 ?(?:씩 )?(?:운동|가능)/);if(/매일|날마다/.test(t))d=6;if(/주말/.test(t)){d=2;o.weekend=true;}o.days=d?Math.min(6,Math.max(1,d)):0;
 const h=t.match(/(\d+|한|두) ?시간( ?반| ?30분)?/),mi=t.match(/(\d{2,3}) ?분/);o.min=h&&!/시간 ?(이 )?없/.test(h[0]+t.slice(t.indexOf(h[0])+h[0].length,t.indexOf(h[0])+h[0].length+4))?(+h[1]||HN[h[1]])*60+(h[2]?30:0):mi?+mi[1]:0;if(o.min)o.min=Math.min(90,Math.max(15,o.min));
 const wk=t.match(/(\d{1,2}) ?주(?! ?\d? ?[회번일])(?:간|동안|만|짜리| )/),mo=t.match(/(\d|한|두|세|네) ?(?:달|개월)/);o.weeks=mo?(+mo[1]||HN[mo[1]])*4:wk?+wk[1]:0;if(o.weeks)o.weeks=Math.min(16,Math.max(2,o.weeks));
 o.kit=/헬스장|짐에서|피트니스|머신|바벨|gym/i.test(t)?'gym':/덤벨|아령/.test(t)?'db':/밴드/.test(t)?'band':/집|홈트|맨몸|기구 ?없/.test(t)?'none':'';
 o.lv=/초보|처음|입문|안 ?해 ?봤|오랜만|초급|헬린이/.test(t)?1:/고급|상급|[3-9] ?년|오래 ?(했|해)/.test(t)?3:/중급|[12] ?년|몇 ?년/.test(t)?2:0;
 o.goal=/살 ?(을|도|좀)? ?빼|살 ?빠|다이어트|감량|체지방|뱃살|(kg|키로|킬로) ?.{0,4}(빼|줄)/.test(s)?'fat':/힘 ?(을 )?(기|키|세)|근력|스트렝스|무게 ?(올|늘)/.test(s)?'strength':/유연|스트레칭|자세 ?(교정|좋)|거북목 ?교정/.test(s)?'mobility':/체력|스태미나|지구력|숨 ?차/.test(s)?'fit':/몸 ?만들|몸짱|근육|벌크|근성장|힙업|식스팩|복근|탄탄|바디프로필|바프|어깨 ?(를 )?(넓|키)|깡패/.test(s)?'hyper':'';
 o.focus=[];const F={glute:/힙업|엉덩이 ?(를 |을 )?(키|운동|위주|집중|근육|만들|업)/,leg:/하체 ?|허벅지 ?(를 )?(키|운동|근육)/,chest:/가슴 ?(을 |를 )?(근육|키|운동|위주|집중|만들|넓)|갑빠/,back:/등 ?(을 |를 )?(근육|키|운동|위주|집중|넓|만들)|역삼각/,shoulder:/어깨 ?(를 |을 )?(근육|키|넓|운동|위주|집중|만들|깡패)/,arm:/팔 ?(을 |를 )?(근육|키|운동|위주|굵)|이두|삼두|팔뚝/,core:/복근|식스팩|뱃살|코어/};
 for(const f in F)if(F[f].test(s))o.focus.push(f);o.focus=o.focus.slice(0,2);
 if(o.pain&&o.areas.length&&!o.goalish)o.kind='pain';else if(o.goalish&&o.pain&&o.areas.length)o.kind='both';else if(o.goalish||o.goal)o.kind='plan';else if(o.pain)o.kind='where';else if(Object.values(AREA).some(r=>r.test(body)))o.kind='pain',o.areas=Object.keys(AREA).filter(a=>AREA[a].test(a==='neck'?clean:body));else o.kind='unknown';
 return o;}

/* ---------- 스케줄 만들기 ---------- */
function pickEx(pat,ctx,used){const ok=(POOL[pat]||[]).filter(([id,k,l])=>HAS[ctx.kit].includes(k)&&l<=ctx.lv&&!ctx.avoid.has(id)&&!(['db','gym'].includes(ctx.kit)&&['pushplus','scaption'].includes(id))&&!(ctx.lv>1&&['wallpush','sitstand'].includes(id)&&!ctx.avoid.size));if(!ok.length)return null;
 const fresh=ok.filter(x=>!used.has(x[0]));if(!fresh.length)return null;const l=fresh;
 const top=['core','glute','stretch','rear','cardio'].includes(pat)?(ctx.day+used.size)%l.length:Math.max(0,l.length-1-(ctx.day%2&&l.length>1?1:0));return l[top][0];}
function dosePlan(id,g,lv,pat){const e=E(id),d=e.d;if(pat==='stretch'||e.c==='신장'||e.c==='가동')return [2,Math.min(d[1],3),30,15];
 if(pat==='cardio')return [g==='fat'||g==='fit'?4:3,1,d[2],d[3]];if(d[2]>=10)return [3,1,lv>1?Math.max(30,d[2]):Math.min(30,Math.max(20,d[2])),45];
 const main=['squat','hinge','push','pull','vpush'].includes(pat),loaded=(POOL[pat]||[]).some(x=>x[0]===id&&['db','gym'].includes(x[1]));
 if(g==='strength'&&main&&loaded)return [lv>2?4:3,5,0,150];if(g==='hyper'||g==='strength')return [lv>2&&main?4:3,main?10:12,0,main?75:60];if(g==='fat')return [3,12,0,45];return [lv>1?3:2,15,0,45];}
const secs=i=>i.s*((i.h>=10?i.r*(i.h+3):i.r*(4+i.h))+i.q);
function makePlan(o){
 const lv=o.lv||1,kit=o.kit||'none',goal=o.goal||'hyper',n=o.days||3,min=o.min||40,weeks=o.weeks||8,avoid=new Set((o.areas||[]).flatMap(a=>AVOID[a]||[]));
 let dows=o.weekend?[6,0].slice(0,n):DAYSET[n],F=['squat','push','hinge','pull','core'],U=['push','pull','vpush','rear','side','bi','tri'],Lw=['squat','hinge','squat','glute','calf','core'],Ps=['push','vpush','push','side','tri','core'],Pl=['pull','rear','pull','bi','core'];
 let tpl;if(goal==='mobility')tpl=Array(n).fill(['전신 유연성',['stretch','stretch','stretch','stretch','core','rear','stretch','stretch']]);
 else if(goal==='fat'||goal==='fit')tpl=Array.from({length:n},(_,i)=>i%2?['전신 + 유산소',['hinge','pull','squat','core','cardio','cardio','glute','push']]:['전신 + 유산소',['squat','push','cardio','pull','core','cardio','hinge','calf']]);
 else if(n<=3)tpl=Array.from({length:n},(_,i)=>['전신 '+'ABC'[i],[...[F,['hinge','pull','core','squat','vpush'],['squat','pull','push','glute','core']][i],'side','glute','bi','calf']]);
 else{const up=['상체',U],lo=['하체',Lw],ps=['밀기 (가슴·어깨)',Ps],pl=['당기기 (등·팔)',Pl];tpl=n===4?[up,lo,up,lo]:n===5?[ps,pl,lo,up,lo]:[ps,pl,lo,ps,pl,lo];}
 /* 통증이 함께 있으면 해당 질환 1단계 운동 두 개를 앞에 둔다 */
 const care=(o.areas||[]).length?[...new Set([...(o.conds||[]).flatMap(c=>CD(c).ph[0][2]),...o.areas.flatMap(a=>GENERAL[a])])].slice(0,2):[];
 const days=tpl.map(([title,pats],i)=>{const used=new Set(care),items=care.map(id=>{const d=E(id).d;return {id,p:'care',s:2,r:d[1],h:d[2],q:d[3]};});
  const foc=(o.focus||[]).flatMap(f=>FOCUS[f][1]),isUp=title.startsWith('상체')||title.startsWith('밀기')||title.startsWith('당기기'),okF=foc.filter(p=>n<=3||goal==='fat'||goal==='fit'||(isUp?['push','vpush','pull','rear','side','bi','tri','core']:['squat','hinge','glute','core']).includes(p));
  const seq=goal==='mobility'?pats:[...pats.slice(0,3),...okF,...pats.slice(3)],budget=(min-6)*60;let t=items.reduce((a,x)=>a+secs(x),0);
  for(const p of seq){const id=pickEx(p,{kit,lv,avoid,day:i},used);if(!id)continue;const d=dosePlan(id,goal,lv,p),it={id,p,s:d[0],r:d[1],h:d[2],q:min<=30&&goal!=='strength'?Math.min(45,d[3]):d[3]};if(t+secs(it)>budget&&items.length>=3)continue;used.add(id);items.push(it);t+=secs(it);}
  /* 시간이 남으면 세트를 늘린다 */
  for(const it of items){if(['care','stretch'].includes(it.p)||it.s>=4)continue;const add=secs(it)/it.s;if(t+add<=budget&&lv>1){it.s++;t+=add;}}
  return {dow:dows[i],title,items};});
 return {id:uid(),goal,kit,lv,min,weeks,focus:o.focus||[],areas:o.areas||[],conds:o.conds||[],start:monday(new Date()).getTime(),made:Date.now(),days,done:{}};}
const monday=d=>{const x=new Date(d);x.setHours(12,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x;};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
/* 주차별 진행: 2~3주는 반복 +1~2, 4주마다 세트를 줄여 회복 */
function weekItem(it,w){const x={...it};if(['care','stretch'].includes(it.p))return x;const c=w%4,b=Math.floor(w/4);if(c===3)x.s=Math.max(1,x.s-1);else if(x.h>=10)x.h+=c*5+b*5;else if(x.r>6)x.r+=c+Math.min(b,2);return x;}
function weekNote(w){return ['자세를 익히는 주입니다. 두세 번 더 할 수 있을 때 멈추세요.','반복을 한 번씩 늘립니다.','반복을 조금 더 늘립니다. 목표를 쉽게 채우면 무게를 조금 올리세요.','회복 주입니다. 세트를 하나씩 줄입니다.'][w%4];}
function cleanPlan(p){if(!p||typeof p!=='object'||!Array.isArray(p.days))return null;const pats=[...Object.keys(POOL),'care'],days=p.days.filter(d=>d&&Array.isArray(d.items)).slice(0,7).map(d=>({dow:num(d.dow,1,0,6),title:str(d.title,30),items:d.items.filter(i=>i&&E(i.id)).slice(0,15).map(i=>({id:i.id,p:pats.includes(i.p)?i.p:'core',s:num(i.s,3,1,10),r:num(i.r,10,1,100),h:num(i.h,0,0,300),q:num(i.q,45,0,300)}))}));if(!days.length)return null;
 return {id:/^[a-z0-9]{4,20}$/.test(p.id)?p.id:uid(),goal:PLANGOAL[p.goal]?p.goal:'hyper',kit:KIT[p.kit]?p.kit:'none',lv:num(p.lv,1,1,3),min:num(p.min,40,10,120),weeks:num(p.weeks,8,1,52),focus:(Array.isArray(p.focus)?p.focus:[]).filter(f=>FOCUS[f]),areas:(Array.isArray(p.areas)?p.areas:[]).filter(f=>AREAK[f]),conds:(Array.isArray(p.conds)?p.conds:[]).filter(CD),start:monday(new Date(num(p.start,Date.now(),0,9e15))).getTime(),made:num(p.made,Date.now(),0,9e15),days,done:Object.fromEntries(Object.entries(p.done&&typeof p.done==='object'?p.done:{}).filter(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&v).map(([k])=>[k,true]))};}

/* ---------- 화면 ---------- */
const TRY=['무릎이 계단 내려갈 때 아파요','어깨가 굳어서 팔이 안 올라가요','집에서 주 3회 30분, 초보인데 몸 만들고 싶어요','헬스장 주 4회 어깨 넓히고 싶어','허리가 뻐근한데 살도 빼고 싶어요'];
const coachBox=()=>`<form class="ask" data-form="coach"><textarea id="cq" maxlength="300" placeholder="예: 오래 앉으면 허리가 아파요&#10;예: 주 3회 집에서 근육 키우고 싶어요" aria-label="하고 싶은 말">${esc(U.cq)}</textarea><button class="btn" type="submit">추천받기</button></form>`;
function vCoach(){const o=U.co;return `<div class="pad"><h1>코치</h1><p class="mute" style="margin:6px 0 16px">아픈 곳이나 목표를 편하게 적어 주세요.</p>${coachBox()}${o?coachAnswer(o):`<h2>이렇게 써 보세요</h2><div class="rows">${TRY.map(t=>`<button data-a="try" data-v="${t}"><span>${t}</span>${ic('go')}</button>`).join('')}</div>${S.plan?`<h2>내 스케줄</h2><div class="rows">${row('go','plan',planName(S.plan),planLine(S.plan))}</div>`:''}<p class="mute small" style="margin-top:20px">적은 내용은 이 기기 안에서만 해석하고 저장하지 않습니다. 정해진 규칙으로 운동 정보를 찾아 주는 기능이며 의학적 진단이 아닙니다.</p>`}</div>`;}
const stop=(h,b)=>`<div class="stop" style="margin-top:22px"><h2>${h}</h2>${b}</div>`;
function coachAnswer(o){
 if(o.crisis)return `<div class="note" style="margin-top:22px"><h3>많이 힘드셨겠어요</h3><p style="margin-top:8px">운동 이야기는 잠시 미뤄 두고 싶습니다. 혼자 견디지 않아도 됩니다. 지금 바로 이야기할 수 있는 곳이 있어요.</p><p style="margin-top:12px"><b>자살예방상담전화 109</b> (24시간)</p><p><b>정신건강 위기상담전화 1577-0199</b></p><p style="margin-top:12px">지금 위험하다고 느끼면 119에 전화하거나 가까운 사람에게 곁에 있어 달라고 말해 주세요.</p></div>`;
 if(o.eating)return `<div class="note" style="margin-top:22px"><h3>지금은 스케줄보다 몸을 돌보는 일이 먼저예요</h3><p style="margin-top:8px">적어 주신 내용을 보면 먹는 일로 힘든 시간을 보내고 있을 수 있어 운동 계획을 만들지 않았습니다. 의지의 문제가 아니며 도움을 받으면 나아질 수 있습니다.</p><p style="margin-top:12px">가까운 정신건강의학과나 <b>정신건강 위기상담전화 1577-0199</b>에 이야기해 보세요. 어지럼, 실신, 가슴 두근거림이 있으면 바로 진료를 받으세요.</p></div>`;
 if(o.emer)return stop('지금 바로 119 또는 응급실','<p>적어 주신 증상은 응급일 수 있습니다. 운동을 하지 말고 바로 도움을 받으세요. 직접 운전하지 마세요.</p>');
 let h='';
 if(o.drug)h+=`<div class="warn"><b>약물 사용은 안내하지 않습니다</b>심장, 간, 호르몬에 심각한 문제를 일으킬 수 있습니다. 이미 쓰고 있다면 의사에게 알리세요.</div>`;
 if(o.fast)h+=`<div class="warn"><b>빠른 감량은 권하지 않습니다</b>짧은 기간에 많이 줄이면 근육 손실과 건강 문제가 생길 수 있습니다. 대신 꾸준히 이어 갈 스케줄을 만들어 드립니다. 식사는 의사나 영양사와 상의하세요.</div>`;
 if(o.kind==='where')return h+`<h2>어디가 불편하세요?</h2><div class="chips wrap">${Object.entries(AREAK).map(([k,v])=>`<button data-a="cadd" data-v="${k}">${v}</button>`).join('')}</div>`;
 if(o.kind==='unknown')return h+`<h2>조금 더 알려 주세요</h2><p class="mute">아픈 부위나 운동 목표가 보이지 않았습니다. 아래에서 골라도 됩니다.</p><div class="btns"><button class="btn sub" data-a="ckind" data-v="where">아픈 곳이 있어요</button><button class="btn sub" data-a="ckind" data-v="plan">몸을 만들고 싶어요</button></div>`;
 if(o.kind==='pain')return h+painHTML(o);
 return h+(o.kind==='both'?`<div class="note" style="margin-top:22px"><b>${o.areas.map(a=>AREAK[a]).join(', ')}</b>에 부담이 큰 운동은 빼고, 불편한 부위를 위한 운동을 앞에 넣습니다.</div>${gate(o)}`:'')+(o.kind==='both'&&!o.safe?'':planForm(o));}
/* 위험 신호 확인을 마쳐야 운동을 보여 준다 */
function gate(o){if(o.safe)return '';const q=[...new Set([...o.areas.flatMap(a=>ASK[a]||[]),...ASK.all])];
 return (o.clinic?`<div class="warn"><b>먼저 진료를 받으세요</b>적어 주신 내용에 의사가 확인해야 할 신호가 있습니다. 진료 전에는 운동을 시작하지 마세요.</div>`:'')+`<h2>먼저 확인할게요</h2><p>아래 중 하나라도 해당하나요?</p><ul class="dots" style="margin-top:10px">${q.map(x=>`<li>${x}</li>`).join('')}</ul><div class="btns h"><button class="btn line" data-a="cflag">해당해요</button><button class="btn" data-a="csafe">모두 아니에요</button></div>`;}
const goRow=(id,why)=>`<div class="rec">${thumb(id)}<div><b>${E(id).k}</b><small>${why}</small></div><button class="btn sub" data-a="ex" data-v="${id}">이동</button></div>`;
function painHTML(o){
 if(o.flagged)return stop('운동보다 진료가 먼저입니다','<p>위험 신호가 있으면 이 앱의 운동을 하지 말고 의사에게 확인받으세요. 소변 이상, 마비, 가슴 통증이 있으면 119에 연락하세요.</p>')+`<div class="btns"><button class="btn line" data-a="flags">위험 신호 자세히 보기</button></div>`;
 const g=gate(o);if(g)return g;
 const pain=o.score===null?U.cs:o.score,cs=o.conds.map(CD),st=pain>=4||o.trauma?0:1,ids=cs.length?cs[0].ph[st][2]:o.areas.flatMap(a=>GENERAL[a]).slice(0,4);
 return `<h2>지금 통증은 몇 점인가요?</h2><input id="cpain" type="range" min="0" max="10" value="${pain}" aria-label="통증 점수"><p><b id="cpv">${pain}</b>점 / 10점</p>
 ${pain>=7?'<div class="warn"><b>통증이 심합니다</b>오늘은 쉬고 진료를 받으세요. 아래 운동은 통증이 6점 아래로 내려간 뒤에 시작합니다.</div>':''}${o.trauma?'<div class="warn"><b>다친 지 얼마 안 됐다면</b>며칠은 보호가 먼저입니다. 붓기가 심하거나 체중을 못 실으면 X선이 필요합니다.</div>':''}${o.preg?'<div class="warn"><b>임신 중이거나 출산 직후라면</b>산부인과 의사에게 운동해도 되는지 먼저 확인하세요.</div>':''}${o.minor?'<div class="warn"><b>성장기라면</b>성장판 문제일 수 있으니 2주 넘게 아프면 진료를 받으세요.</div>':''}
 ${pain>=7?'':`<h2>지금 할 운동</h2>${ids.map(id=>goRow(id,DEEP[id].z)).join('')}<div class="btns h"><button class="btn" data-a="cprog" data-v="${st}">프로그램으로 저장</button><button class="btn sub" data-a="cplan">스케줄로 짜기</button></div>`}
 ${cs.length?`<h2>비슷한 상태 알아보기</h2><p class="mute small">적어 주신 말과 겹치는 정보입니다. 진단이 아닙니다.</p><div class="rows">${cs.map(c=>row('cond',c.id,c.k,c.z)).join('')}</div>${cs[0]?`<div class="warn"><b>피할 것</b>${easy(cs[0].no)}</div>`:''}`:`<h2>${AREAK[o.areas[0]]} 정보 더 보기</h2><div class="rows">${CONDS.filter(c=>c.r===AREAREG[o.areas[0]]).slice(0,4).map(c=>row('cond',c.id,c.k,c.z)).join('')}</div>`}
 <h2>운동 중 통증 기준</h2>${LIGHT}<p class="mute small" style="margin-top:12px">2~4주 해도 나아지지 않으면 진료를 받으세요.</p>`;}
function planForm(o){if(o.flagged)return painHTML(o);const g=(t,k,l,multi)=>`<h3 style="margin:20px 0 8px">${t}</h3><div class="chips wrap">${l.map(([v,n])=>`<button data-a="cset" data-v="${v}" data-k="${k}" aria-pressed="${multi?o[k].includes(v):String(o[k])===String(v)}">${n}</button>`).join('')}</div>`;
 o.goal=o.goal||'hyper';o.days=o.days||3;o.min=o.min||40;o.kit=o.kit||'none';o.lv=o.lv||1;o.weeks=o.weeks||8;const near=(v,l)=>l.reduce((a,b)=>Math.abs(b-v)<Math.abs(a-v)?b:a);const mn=[20,30,40,60,90],wk=[4,8,12,16];
 o.min=near(o.min,mn);o.weeks=near(o.weeks,wk);
 return `<h2>이렇게 이해했어요</h2><p class="mute small">다르면 눌러서 바꾸세요.</p>${g('목표','goal',Object.entries(PLANGOAL))}${g('일주일에','days',[1,2,3,4,5,6].map(n=>[n,n+'일']))}${g('한 번에','min',mn.map(n=>[n,n+'분']))}${g('기구','kit',Object.entries(KIT).map(([k,v])=>[k,v[1]]))}${g('운동 경험','lv',[[1,'처음·오랜만'],[2,'1년 안팎'],[3,'오래 했어요']])}${g('더 키우고 싶은 곳 (최대 2곳)','focus',Object.entries(FOCUS).map(([k,v])=>[k,v[0]]),1)}${g('기간','weeks',wk.map(n=>[n,n+'주']))}
 ${o.heart||o.preg||o.minor?`<div class="warn"><b>시작 전에 확인하세요</b>${o.minor?'성장기에는 보호자나 지도자와 함께 하고, 무거운 무게보다 자세를 먼저 익히세요. ':''}${o.heart?'심장·혈압·당뇨 등 지병이 있으면 운동 강도를 의사와 먼저 정하세요. ':''}${o.preg?'임신 중이거나 출산 직후라면 산부인과 의사에게 먼저 확인하세요.':''}</div>`:''}
 <div class="btns"><button class="btn" data-a="cmake">스케줄 만들기</button></div>${S.plan?'<p class="mute small" style="margin-top:10px">새로 만들면 지금 스케줄을 대신합니다.</p>':''}`;}
const planName=p=>`${PLANGOAL[p.goal]} ${p.weeks}주`,planLine=p=>`주 ${p.days.length}일, 하루 약 ${p.min}분, ${KIT[p.kit][1]}`;
const progSeg=c=>`<div class="seg" style="margin-top:10px">${[['prog','프로그램'],['plan','스케줄']].map(([k,t])=>`<button data-a="tab" data-v="${k}" aria-pressed="${k===c}">${t}</button>`).join('')}</div>`;
const planWeek=(p,d)=>Math.round((monday(d)-p.start)/6048e5);
function dayItems(p,date){const w=Math.max(0,planWeek(p,date)),d=p.days.find(x=>x.dow===date.getDay());return d?{day:d,w,items:d.items.map(i=>weekItem(i,w))}:null;}
function vPlan(){const p=S.plan,head=`<div class="pad" style="padding-bottom:0"><h1>프로그램</h1></div>${progSeg('plan')}`;
 if(!p)return head+`<div class="pad"><div class="empty">${bodySVG('frontsup',{vb:'60 90 280 200',label:''})}<h3>아직 스케줄이 없습니다</h3><p class="mute" style="margin-top:6px">목표와 가능한 요일 수를 적으면 매일 할 운동을 짜 드립니다.</p></div><div class="btns"><button class="btn" data-a="go" data-v="coach">코치에게 스케줄 받기</button></div></div>`;
 const now=new Date();now.setHours(12,0,0,0);const sel=U.pd?new Date(U.pd+'T12:00:00'):now,w=planWeek(p,sel),mon=monday(sel),wk=[...Array(7)].map((_,i)=>{const d=new Date(mon);d.setDate(d.getDate()+i);return d;}),x=w>=0&&w<p.weeks?dayItems(p,sel):null,total=p.weeks*p.days.length,dn=Object.keys(p.done).length,past=w>=p.weeks;
 return head+`<div class="pad"><h2 style="margin-top:0">${planName(p)}</h2><p class="mute">${planLine(p)}</p><div class="bar2"><i style="width:${Math.min(100,dn/total*100)}%"></i></div><p class="small mute">${total}번 중 ${dn}번 완료</p>
 <div class="wk"><button class="icon" data-a="pweek" data-v="-7" aria-label="지난주" ${w<=0?'disabled style="opacity:.3"':''}>${ic('back')}</button><b>${past?'기간 종료':`${w+1}주차`}</b><button class="icon" data-a="pweek" data-v="7" aria-label="다음 주" ${w>=p.weeks-1?'disabled style="opacity:.3"':''}>${ic('go')}</button></div>
 <div class="days">${wk.map(d=>{const has=p.days.some(q=>q.dow===d.getDay()),k=iso(d);return `<button data-a="pday" data-v="${k}" aria-pressed="${k===iso(sel)}" class="${has?'has':''} ${p.done[k]?'dn':''}" aria-label="${d.getMonth()+1}월 ${d.getDate()}일 ${has?'운동하는 날':'쉬는 날'}${p.done[k]?', 완료':''}"><small>${DOW[d.getDay()]}</small><b>${d.getDate()}</b><i></i></button>`;}).join('')}</div>
 ${past?'<p style="margin-top:20px">계획한 기간을 마쳤습니다. 코치에서 다음 스케줄을 만들어 보세요.</p>':x?`<h2>${iso(sel)===iso(now)?'오늘':`${sel.getMonth()+1}월 ${sel.getDate()}일`}: ${x.day.title}</h2><p class="mute">${weekNote(x.w)} 약 ${Math.round(x.items.reduce((a,i)=>a+secs(i),0)/60)+6}분 걸립니다.</p>
 <div class="note" style="margin:14px 0 4px">준비운동 3~5분: 제자리 걷기와 첫 운동을 가볍게 한 세트. 끝나면 편하게 호흡하며 마무리합니다.</div>
 ${x.items.map((i,n)=>`<div class="rec">${thumb(i.id)}<div><b>${E(i.id).k}</b><small>${i.p==='care'?'불편한 곳을 위한 운동, ':''}${doseT({t:'e',...i})}</small><button class="swap" data-a="pswap" data-v="${n}">다른 운동으로</button></div><button class="btn sub" data-a="ex" data-v="${i.id}">이동</button></div>`).join('')}
 <div class="btns">${iso(sel)<=iso(now)||iso(sel)===iso(now)?`<button class="btn" data-a="prun">${p.done[iso(sel)]?'다시 운동하기':'운동 시작'}</button><button class="btn line" data-a="pdone">${p.done[iso(sel)]?'완료 취소':'완료로 표시'}</button>`:`<button class="btn sub" data-a="prun">미리 해 보기</button>`}</div>`:`<h2>쉬는 날</h2><p>근육은 쉬는 동안 회복합니다. 가볍게 걷거나 스트레칭하면 좋습니다.</p>`}
 <h2>운동 요일</h2><div class="chips wrap">${[1,2,3,4,5,6,0].map(d=>`<button data-a="pdow" data-v="${d}" aria-pressed="${p.days.some(x=>x.dow===d)}">${DOW[d]}</button>`).join('')}</div><p class="mute small" style="margin-top:8px">${U.mv!=null?`${DOW[U.mv]}요일을 옮길 요일을 누르세요.`:'켜진 요일을 누른 뒤 옮길 요일을 누르세요.'}</p>
 ${p.areas.length?`<div class="warn"><b>${p.areas.map(a=>AREAK[a]).join(', ')} 보호 중</b>부담이 큰 운동을 뺐습니다. 통증이 6점을 넘거나 2~4주 뒤에도 그대로면 진료를 받으세요.</div>`:''}
 <h2>이렇게 짰어요</h2><ul class="dots"><li>${p.days.length>=2?'주요 근육을 일주일에 두 번쯤 쓰도록 나눴습니다.':'주 1회로도 시작할 수 있습니다. 익숙해지면 2회로 늘리세요.'}</li><li>4주마다 한 주는 세트를 줄여 회복합니다.</li><li>한 세트를 마칠 때 두세 번 더 할 수 있는 힘을 남기세요. 끝까지 쥐어짤 필요는 없습니다.</li>${p.goal==='fat'?'<li>쉬는 날에도 숨이 조금 차는 걷기를 더하면 좋습니다. 체중보다 꾸준함을 목표로 하세요.</li>':''}</ul><p class="src">참고: ACSM Resistance Training Position Stand (2026)</p>
 <div class="btns">${N?.addCalendar?'<button class="btn line" data-a="pcal">휴대폰 캘린더에 넣기</button>':''}<button class="btn line" data-a="pshare">${N?'스케줄 공유':'글로 복사'}</button><button class="btn line" data-a="go" data-v="coach">새로 짜기</button><button class="btn line" data-a="pdel">스케줄 삭제</button></div></div>`;}
function planText(p){return `${planName(p)} 스케줄\n${planLine(p)}\n`+p.days.map(d=>`\n[${DOW[d.dow]}] ${d.title}\n`+d.items.map(i=>`- ${E(i.id).k}: ${doseT({t:'e',...i})}`).join('\n')).join('\n')+'\n\n4주마다 한 주는 세트를 하나씩 줄입니다. 아프면 멈추고 확인하세요.';}
const selDate=()=>U.pd?new Date(U.pd+'T12:00:00'):new Date();
function ask(t){U.cq=t;U.co=readPrompt(t);U.cs=3;}
const COACH={
 go:v=>go(v),try:v=>{ask(v);render();setTimeout(()=>$('#view').scrollTo?.(0,0));},
 cadd:v=>{U.co={...U.co,kind:'pain',pain:true,areas:[v]};render(true);},ckind:v=>{U.co.kind=v;render(true);},
 csafe:()=>{U.co.safe=true;render(true);},cflag:()=>{U.co.flagged=true;U.co.safe=false;U.co.kind='pain';render(true);},
 cset:(v,b)=>{const k=b.dataset.k,o=U.co;if(k==='focus')o.focus=o.focus.includes(v)?o.focus.filter(x=>x!==v):[...o.focus,v].slice(-2);else o[k]=['days','min','lv','weeks'].includes(k)?+v:v;if(k==='days')o.weekend=false;render(true);},
 cplan:()=>{U.co={...U.co,kind:'both',goal:U.co.goal||'fit'};render();},
 cprog:v=>{const o=U.co;if(o.conds.length)return ACT.phase(o.conds[0],{dataset:{i:v}});const p={id:uid(),name:AREAK[o.areas[0]]+' 운동',goal:'pain',memo:'',made:Date.now(),items:o.areas.flatMap(a=>GENERAL[a]).slice(0,4).map(e=>mkItem('e',e,0,'pain')),logs:[]};S.programs.unshift(p);save();go('p-'+p.id);toast('프로그램을 만들었습니다');},
 cmake:()=>{S.plan=makePlan(U.co);U.pd='';U.mv=null;save();/* 오늘이 쉬는 날이면 다음 운동일을 보여 준다 */const d=new Date();for(let i=0;i<8;i++){if(S.plan.days.some(x=>x.dow===d.getDay())){U.pd=iso(d);break;}d.setDate(d.getDate()+1);}U.co=null;U.cq='';go('plan');toast('스케줄을 만들었습니다');},
 pday:v=>{U.pd=v;render(true);},pweek:v=>{const d=selDate();d.setDate(d.getDate()+ +v);U.pd=iso(d);render(true);},
 pdone:()=>{const k=iso(selDate());if(S.plan.done[k])delete S.plan.done[k];else S.plan.done[k]=true;save();render(true);toast(S.plan.done[k]?'완료했습니다. 잘하셨어요.':'완료 표시를 지웠습니다');},
 pdow:v=>{v=+v;const p=S.plan,has=p.days.find(d=>d.dow===v);if(U.mv==null){if(has)U.mv=v;else return toast('먼저 켜진 요일을 누르세요');}else{const a=p.days.find(d=>d.dow===U.mv);if(v!==U.mv){if(has)has.dow=U.mv;a.dow=v;p.days.sort((x,y)=>(x.dow||7)-(y.dow||7));save();toast('요일을 바꿨습니다');}U.mv=null;}render(true);},
 pswap:v=>{const p=S.plan,x=dayItems(p,selDate()),it=x.day.items[+v],av=new Set(p.areas.flatMap(a=>AVOID[a]||[])),used=new Set(x.day.items.map(i=>i.id)),src=it.p==='care'?p.areas.flatMap(a=>GENERAL[a]).map(id=>[id,'',1]):POOL[it.p],l=src.filter(([id,k,lv])=>HAS[p.kit].includes(k)&&lv<=p.lv+1&&!av.has(id)),cur=l.findIndex(q=>q[0]===it.id);
  for(let i=1;i<=l.length;i++){const n=l[(cur+i+l.length)%l.length];if(!used.has(n[0])){const d=it.p==='care'?[2,...E(n[0]).d.slice(1)]:dosePlan(n[0],p.goal,p.lv,it.p);Object.assign(it,{id:n[0],s:d[0],r:d[1],h:d[2],q:d[3]});save();render(true);return toast(`${E(n[0]).k}(으)로 바꿨습니다`);}}toast('지금 기구로 바꿀 만한 다른 운동이 없습니다');},
 prun:()=>{const k=iso(selDate()),x=dayItems(S.plan,selDate());openRun({id:'plan',items:x.items.map(i=>({t:'e',id:i.id,s:i.s,r:i.r,h:i.h,q:i.q}))});R.kind='s';R.day=k;},
 pshare:()=>{const t=planText(S.plan);N?N.share(t):copy(t,'스케줄을 복사했습니다');},
 pcal:()=>sheet(`<h2 style="margin:0">캘린더에 넣기</h2><p style="margin-top:8px">운동 요일마다 반복 일정이 만들어집니다. 다음 화면에서 저장을 눌러 주세요.</p><label for="pt">시작 시각</label><input id="pt" type="time" value="19:00"><div class="btns h"><button class="btn sub" data-a="close">취소</button><button class="btn" data-a="pcalok">일정 만들기</button></div>`),
 pcalok:()=>{const p=S.plan,[h,m]=($('#pt').value||'19:00').split(':').map(Number),d=new Date();d.setHours(h,m,0,0);for(let i=0;i<8&&(d<new Date()||!p.days.some(x=>x.dow===d.getDay()));i++)d.setDate(d.getDate()+1);const end=new Date(p.start);end.setDate(end.getDate()+p.weeks*7-1);
  N.addCalendar(`운동: ${planName(p)}`,p.days.map(x=>`${DOW[x.dow]}: ${x.title}`).join('\n'),String(d.getTime()),p.min,`FREQ=WEEKLY;BYDAY=${p.days.map(x=>['SU','MO','TU','WE','TH','FR','SA'][x.dow]).join(',')};UNTIL=${iso(end).replace(/-/g,'')}T145900Z`);closeOver();},
 pdel:()=>sheet(`<h2 style="margin:0 0 8px">스케줄을 삭제할까요?</h2><p>완료 기록도 함께 지워지며 되돌릴 수 없습니다.</p><div class="btns h"><button class="btn sub" data-a="close">취소</button><button class="btn" data-a="pdelok">삭제</button></div>`),pdelok:()=>{S.plan=null;save();closeOver();render();toast('삭제했습니다');},
};
document.addEventListener('submit',e=>{if(e.target.dataset.form!=='coach')return;e.preventDefault();const t=$('#cq').value.trim();if(!t){$('#cq').focus();return toast('아픈 곳이나 목표를 적어 주세요');}ask(t);$('#cq').blur();render();});
document.addEventListener('input',e=>{if(e.target.id==='cq')U.cq=e.target.value;if(e.target.id==='cpain')$('#cpv').textContent=e.target.value;});
document.addEventListener('change',e=>{if(e.target.id==='cpain'){U.co.score=+e.target.value;render(true);}});
