# 그림과 3D 자료 만들기

앱을 고치거나 빌드하는 데는 필요 없습니다. 도판이나 3D 사람을 다시 만들 때만 씁니다.

| 명령 | 결과 |
|---|---|
| `python3 atlas/make.py 출력폴더 4` | 해부 도판 4장(`*.webp`)과 누르는 영역 `plates.js` |
| `python3 human/build.py 출력폴더` | 3D 사람 `figdata.js`, 텍스처 `c.webp`(운동하는 사람), `m.webp`(검사자) (도판을 먼저 한 번 만든 뒤 실행) |
| `python3 human/thumbs.py [운동id]` | 목록에 쓰는 동작 그림 `img/x/*.webp`. `scenes.js`를 고쳤을 때 실행 |

필요한 것: Python 3, gcc, `pip install numpy scipy opencv-python trimesh pillow playwright`, `playwright install chromium`

## 원본 자료 (`tools/data` 또는 `BAREUN_DATA` 폴더)

| 폴더 | 받는 곳 | 이용 조건 |
|---|---|---|
| `anatomy-model/` | npm `@dagno/anatomy-model` 0.1.2 | BodyParts3D 4.0, CC BY 4.0 |
| `ara3d-data/` | npm `ara3d-data` | MakeHuman, CC0 |
| `mpfb2/targets/` | PyPI `anny` 의 `anny/data/mpfb2/targets` | MakeHuman, CC0 |

얼굴, 피부, 머리카락은 `human/groom.py`에서 만듭니다. `FACE`(이목구비), `BODY`(근육), `HL`(머리선) 값을 바꾸고 `human/build.py`, `atlas/make.py`, `human/thumbs.py` 순서로 다시 돌리면 앱 전체에 반영됩니다. 바지 색은 `build.py`의 `shortstex`, 검사자 옷 색은 `mo`입니다.

## 동작 고치기

`app/src/main/assets/www/scenes.js`(운동), `scenest.js`(검사)에 단계별 자세가 있습니다.

- `ph` 단계별 자세, `cap` 단계 설명(마지막 하나는 돌아오는 설명), `cam` [좌우 각도, 위아래 각도]
- `o` 골반 위치와 방향, `sp`/`th`/`nk`/`hd` 허리·등·목·머리의 [굽힘, 기울임, 돌림]
- 팔 `aL`/`aR`: `{e 올린 각도, p 방향, k 팔꿈치, r 바깥 돌림, pr 엎침, g 주먹}` 또는 `{to 손이 닿을 곳}`
- 다리 `lL`/`lR`: `{h [굽힘, 벌림, 돌림], k 무릎, a 발목}` 또는 `{gd [x, z, 발끝 방향, 뒤꿈치 들기]}`
- `ex.h` 검사자 두 손이 닿는 곳, `ar` 화살표, `pr` 고정 도구, `dy` 손에 든 도구
