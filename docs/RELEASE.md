# 출시 순서

## 1. 출시 전에 꼭 할 일

- [ ] **전문가 감수.** 해부·검사·테크닉 내용은 일반적으로 통용되는 지식을 정리한 초안입니다. 물리치료사나 해부학 전공자가 `muscles.js`, `data.js`, `deep.js`, `coach.js`를 교재와 대조한 뒤 출시하세요.
- [x] 앱 ID: `com.yeomin.bareunmom` (첫 업로드 후에는 바꿀 수 없으니 철자를 한 번 더 확인)
- [ ] 앱 이름 상표와 스토어 중복 확인
- [ ] `store/privacy-policy.html`의 빈칸(운영자, 이메일, 시행일)을 채우고 웹에 공개 (GitHub Pages, 노션 공개 페이지 등)
- [ ] **코치 기능의 규제 확인.** 증상을 적으면 운동을 추천하므로 식약처의 의료기기(디지털 의료제품 포함) 해당 여부를 출시 전에 문의하세요. 앱은 운동 정보 안내로만 표현하고 진단·처방이라고 쓰지 않습니다.
- [ ] 상담 번호(109, 1577-0199)와 응급 안내 문구가 현재도 맞는지 확인
- [ ] 실제 휴대폰에서 캘린더 등록, 공유, 인쇄, 백업 저장·불러오기, 뒤로 가기, 타이머 소리 확인

## 2. 업로드 키 만들기

Android Studio 터미널에서 프로젝트 폴더에 만듭니다.

    keytool -genkeypair -v -keystore bareunmom-upload.jks -alias bareunmom -keyalg RSA -keysize 2048 -validity 10000

`keystore.properties.example`을 `keystore.properties`로 복사하고 비밀번호를 적습니다. 키 파일과 비밀번호는 따로 백업하고 다른 사람에게 보내지 마세요. 두 파일은 `.gitignore`에 들어 있습니다.

## 3. AAB 만들기

    ./gradlew bundleRelease        (Windows: gradlew.bat bundleRelease)

결과: `app/build/outputs/bundle/release/app-release.aab`

메뉴로 하려면 Build > Generate Signed App Bundle or APK 를 씁니다.

### PC 없이 만들기 (GitHub Actions)

1. GitHub에 **비공개** 저장소를 만들고 이 폴더의 내용을 올립니다. 키 파일은 올리지 않습니다.
2. Settings > Secrets and variables > Actions 에 다음을 등록합니다.
   - `KEYSTORE_BASE64`: `base64 -w0 bareunmom-upload.jks` 결과
   - `STORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`
3. Actions 탭에서 "Release bundle"을 실행하면 AAB와 APK를 내려받을 수 있습니다.

키 파일은 한 번은 컴퓨터(또는 GitHub Codespaces 터미널)에서 2번의 명령으로 만들어야 합니다.

## 4. Play Console

1. 개발자 계정을 만들고 본인 확인을 마칩니다(등록비 25달러, 한 번).
   - **조직 계정을 권합니다.** Google Play는 의료(Medical) 앱을 내는 개발자에게 조직 계정 등록을 요구하고, 의학 참고 앱과 증상 확인 앱을 의료 앱의 예로 듭니다. 이 앱은 특수검사, 질환 설명, 증상별 추천이 있어 여기에 해당할 가능성이 높습니다. 조직 계정에는 D-U-N-S 번호와 사업자 정보가 필요합니다.
   - 개인 계정으로 내려면 특수검사, 질환, 통증 추천을 뺀 운동 전용 버전으로 나누는 방법을 먼저 검토하세요. 의료 기능이 있는데 운동 앱으로만 신고하면 안 됩니다.
2. 앱 만들기: 한국어, 앱, 무료 또는 유료.
3. 앱 콘텐츠
   - 개인정보처리방침 URL
   - 데이터 보안: 수집·공유하는 데이터 없음 (모든 기록이 기기 안에만 저장됨)
   - 건강 앱 선언: Medical reference and education, Physical therapy and rehabilitation 해당 여부 확인
   - 광고 없음, 타겟 연령 18세 이상 권장
4. 스토어 등록정보: `store/` 폴더의 문구와 이미지 사용
5. 2023년 11월 13일 이후 만든 **개인** 계정은 비공개 테스트가 먼저입니다. 테스터 12명 이상이 14일 연속 참여한 뒤 프로덕션 액세스를 신청합니다. 조직 계정은 이 조건의 대상이 아닙니다.
6. 프로덕션 트랙에 AAB를 올리고 심사를 요청합니다.

공식 안내
- 타겟 API: https://support.google.com/googleplay/android-developer/answer/11926878
- 테스트 요건: https://support.google.com/googleplay/android-developer/answer/14151465
- 계정 종류(조직 계정 대상): https://support.google.com/googleplay/android-developer/answer/10788890
- 의료 앱의 범위: https://support.google.com/googleplay/android-developer/answer/13996367
- 건강 앱 정책: https://support.google.com/googleplay/android-developer/answer/16679511
- 건강 앱 선언: https://support.google.com/googleplay/android-developer/answer/14738291

## 5. 문구에서 피할 것

"치료한다", "진단한다", "통증을 없앤다" 같은 효능 표현은 스토어 정책과 의료기기 규제 문제가 될 수 있습니다. 대상자 맞춤 진단·처방 기능을 더할 계획이면 식약처의 의료기기 해당 여부를 먼저 확인하세요.

## 6. 업데이트

`versionCode`를 1씩 올리고 `versionName`을 바꾼 뒤 3번부터 다시 합니다.
