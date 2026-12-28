<p align="center"><img src="docs/images/banner.png" alt="여민쌤의 바른몸" width="100%"></p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.6.0-B3263C" alt="version 1.6.0">
  <img src="https://img.shields.io/badge/Android-7.0%2B-3DDC84?logo=android&logoColor=white" alt="Android 7.0 이상">
  <img src="https://img.shields.io/badge/Java-native%20shell-E76F00" alt="Java">
  <img src="https://img.shields.io/badge/WebGL-3D%20engine-990000?logo=webgl&logoColor=white" alt="WebGL">
  <img src="https://img.shields.io/badge/offline-100%25-260A15" alt="오프라인">
</p>

# 💪 여민쌤의 바른몸

트레이너, 물리치료사와 고객이 함께 쓰는 해부학·운동 Android 앱입니다. 근육을 누르면 설명이 나오고, 운동과 검사는 돌려 볼 수 있는 3D 사람이 직접 보여 줍니다. 아픈 곳이나 목표를 글로 적으면 운동을 추천하고 주간 스케줄까지 짭니다. 인터넷 없이 모든 기능이 동작합니다.

| 근육 | 근골격계 질환 | Special test | 운동 | 테크닉 |
|:---:|:---:|:---:|:---:|:---:|
| **54개** | **32개** | **68개** | **68개** | **14개** |

---

# 🏃 3D 동작

운동 68개와 검사 68개에 모두 움직이는 3D 시연이 있습니다. 붉은 곳은 힘이 들어가거나 늘어나는 근육, 주황 화살표는 움직이는 방향입니다.

<p align="center"><img src="docs/images/exercises.gif" alt="운동 3D 시연 9가지" width="100%"></p>

검사는 검사자의 손 위치까지 보여 줍니다. 왼쪽부터 Lachman, Spurling, Neer 검사입니다.

<p align="center"><img src="docs/images/tests.gif" alt="Special test 3D 시연 3가지" width="100%"></p>

---

# 📱 화면

| 인체 지도 | 운동 | Special test | 심층 근육 |
|:---:|:---:|:---:|:---:|
| <img src="docs/images/screen-1.webp" width="190"> | <img src="docs/images/screen-2.webp" width="190"> | <img src="docs/images/screen-3.webp" width="190"> | <img src="docs/images/screen-4.webp" width="190"> |
| **코치** | **스케줄** | **세션 타이머** | **질환** |
| <img src="docs/images/screen-5.webp" width="190"> | <img src="docs/images/screen-6.webp" width="190"> | <img src="docs/images/screen-7.webp" width="190"> | <img src="docs/images/screen-8.webp" width="190"> |

---

# 🚀 주요 기능

| 기능 | 설명 |
|---|---|
| 🫀 인체 지도 | 앞뒤, 표층과 심층을 바꿔 가며 근육을 누르면 이름, 기시, 정지, 신경, 작용 표시 |
| 🏋️ 운동 | 단계별 3D 시연, 큐잉, 흔한 오류, 운동 중 아픈 곳별 이유와 조절 방법 |
| 🩺 평가 | Special test 68개, 관절가동범위 참고값, 위험 신호 목록 |
| 🦴 질환 | 32개 질환의 특징, 통증이 생기는 이유, 3단계 운동 예시 |
| 💬 코치 | "어깨가 아파서 팔을 못 들겠어요"처럼 적으면 관련 운동 추천 |
| 📅 스케줄 | 요일, 시간, 기구, 경험에 맞춘 최대 16주 운동 계획과 캘린더 등록 |
| ⏱️ 세션 | 세트와 휴식 타이머, 통증 점수 기록 |
| 📄 공유 | 프로그램을 글로 보내거나 PDF로 인쇄, 기록 백업과 불러오기 |
| 👥 사용자 모드 | 고객, 트레이너, 물리치료사에 맞춰 설명의 깊이 조절 |
| 🚨 안전 안내 | 응급 증상이나 위기 표현이 보이면 추천 대신 119, 109 등을 먼저 안내 |

---

# 🏗 구조

```mermaid
flowchart LR
  subgraph APP["Android 앱"]
    MA["MainActivity.java<br/>WebView, 공유, 인쇄, 백업, 진동"]
    UI["app.js<br/>화면, 저장, 타이머"]
    CO["coach.js<br/>문장 해석, 추천, 스케줄"]
    F3["fig3d.js<br/>WebGL 3D 엔진"]
    DB[("근육, 운동, 질환, 검사<br/>데이터")]
    MA --> UI
    UI --> CO
    UI --> F3
    CO --> DB
    UI --> DB
  end
  subgraph TOOLS["tools (Python, C)"]
    AT["atlas<br/>해부 도판 렌더링"]
    HU["human<br/>3D 사람, 얼굴, 근육 자리"]
  end
  AT -->|도판 4장| UI
  HU -->|형상, 텍스처| F3
```

# 🧠 기술 스택

| 영역 | 기술 |
|---|---|
| Mobile | Android (Java), WebView, minSdk 24, targetSdk 36 |
| UI | HTML, CSS, JavaScript (프레임워크와 외부 라이브러리 없음) |
| 3D | WebGL 1, GPU 스키닝(뼈 58개), 역운동학(IK), 그림자 맵 |
| 추천 | 규칙 기반 문장 해석과 스케줄 생성 (서버와 외부 AI 호출 없음) |
| 자료 제작 | Python, NumPy, OpenCV, trimesh, C 래스터라이저 |
| 빌드 | Gradle 9.3.1, Android Gradle Plugin 9.1.1, GitHub Actions |

# 🎯 구현에서 신경 쓴 점

1. **오프라인과 개인정보**: 앱에 인터넷 권한이 없습니다. 기록은 기기 안에만 저장됩니다.
2. **직접 만든 3D 엔진**: 손과 발이 닿을 자리를 정하면 팔다리 각도를 IK로 계산합니다. 검사자의 손은 환자의 살갗 위 지점을 따라갑니다.
3. **근육 강조**: 해부 데이터의 근육 위치를 3D 사람에게 옮겨, 운동마다 해당 근육만 붉게 표시합니다.
4. **가벼운 용량**: 도판, 3D 형상, 동작 그림, 글꼴을 모두 넣고도 테스트 APK가 약 6.6MB입니다.

---

# ▶️ 실행

1. 저장소를 받습니다: `git clone https://github.com/NetworkEngineer-KR/BareunMom.git`
2. 최신 Android Studio에서 `BareunMom` 폴더를 열고 Gradle Sync가 끝날 때까지 기다립니다. SDK(API 36)를 받으라고 하면 설치합니다.
3. 휴대폰을 USB로 연결하거나 에뮬레이터를 켜고 Run을 누릅니다.

브라우저에서 화면만 볼 때:

```bash
cd app/src/main/assets/www
python3 -m http.server      # http://localhost:8000
```

스토어 출시 순서는 [docs/RELEASE.md](docs/RELEASE.md)에 있습니다.

<details>
<summary><b>📂 폴더 구조</b></summary>

| 위치 | 내용 |
|---|---|
| `app/src/main/java/.../MainActivity.java` | 네이티브 셸: 공유, PDF 인쇄, 파일 백업, 진동, 뒤로 가기 |
| `app/src/main/assets/www/app.js`, `style.css` | 화면, 저장, 세션 타이머, 색과 글꼴 |
| `.../www/muscles.js`, `plain.js` | 근육 데이터, 고객 모드의 쉬운 설명 |
| `.../www/data.js`, `deep.js` | 테크닉, 운동, 검사, ROM, 질환과 단계별 운동 |
| `.../www/coach.js` | 문장 해석, 위험 신호 거르기, 운동 추천, 스케줄 생성 |
| `.../www/scenes.js`, `scenest.js` | 운동 68개, 검사 68개의 3D 동작과 단계 설명 |
| `.../www/fig3d.js`, `figs.js`, `figdata.js` | 3D 엔진, 재생 화면, 3D 형상(자동 생성) |
| `.../www/body.js`, `plates.js`, `img/` | 해부 도판과 누르는 영역(자동 생성), 텍스처, 동작 그림 |
| `tools/` | 도판과 3D 사람을 다시 만드는 스크립트 |
| `store/` | 스토어 아이콘, 배너, 스크린샷, 소개 문구, 개인정보처리방침 |
| `docs/` | 출시 순서, 자료 출처와 이용 조건 |

</details>

<details>
<summary><b>🛠️ 자주 바꾸는 것</b></summary>

- 앱 이름: `app/src/main/res/values/strings.xml`, 지도 화면 로고는 `app.js`의 `class="brand"`
- 색: `style.css` 맨 위 `:root`
- 근육·운동 추가: 해당 배열에 한 줄을 더하고 `te`, `ex`, `t`에 id를 연결합니다. 운동은 `scenes.js`에 같은 id로 동작을 넣고 `python3 tools/human/thumbs.py 운동id`로 목록 그림을 만듭니다. 자세한 방법은 [tools/README.md](tools/README.md)에 있습니다.

</details>

---

# ⚠️ 안내

이 앱은 의료기기가 아니며 질병을 진단, 치료, 예방하지 않습니다. 해부학, 검사, 운동 내용은 전문가 감수 전의 참고 자료입니다. 건강 문제는 의료 전문가와 상의하세요.

# 📚 자료 출처

- 근육 도판과 근육 위치: BodyParts3D, © The Database Center for Life Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- 3D 사람: MakeHuman, CC0 1.0
- 글꼴: Pretendard, Hahmlet, SIL Open Font License 1.1

바꾼 점과 전체 표기는 [docs/LICENSES.md](docs/LICENSES.md)에 있습니다.
