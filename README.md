# Unthink Sleep

수면 기록, 백색소음/모노럴 비트 사운드, 스마트 알람을 제공하는 Expo(React Native) 모바일 앱입니다.
[Sleep Tracker](https://apps.apple.com/kr/app/sleep-tracker-%EC%88%98%EB%A9%B4-%EB%B6%84%EC%84%9D-%EC%BD%94%EA%B3%A8%EC%9D%B4%EB%85%B9%EC%9D%8C/id1551928101),
[ReNight](https://apps.apple.com/kr/app/renight-%EB%82%98%EC%9D%B4%ED%8B%80%EB%A6%AC-%EA%B8%B0%EC%83%81-%EC%88%98%EB%A9%B4-%EC%95%8C%EB%9E%8C-%EB%AA%85%EC%83%81/id1619362440)
등 기존 수면 앱들의 핵심 기능(수면 분석/점수, 백색소음·모노럴 비트, 스마트 알람)을 참고해 모바일 MVP로 구성했습니다.

## 기능

- **홈 대시보드** — 최근 수면 점수, 최근 7일 추이 그래프
- **수면 기록** — 취침/기상 시간, 기상 컨디션, 메모 기록 (기기에 저장)
- **사운드** — 화이트/브라운 노이즈, 빗소리, 모노럴 비트(델타·세타)를 재생. 모두 자체 생성한 오디오(`scripts/generate-sounds.js`)라 저작권 이슈가 없습니다. 볼륨/수면 타이머 지원
- **스마트 알람** — 목표 기상 시간, 웨이크업 윈도우, 요일 반복 설정 + 실제 로컬 알림 예약(`expo-notifications`)
- **계정** — 구글/카카오/네이버 로그인 후 클라우드 백업·복원 (아래 "로그인/클라우드 백업 설정" 참고. 키를 넣기 전에는 버튼이 "설정 필요" 상태로 비활성화됩니다)

기본은 기기 내 저장소(`AsyncStorage`)만 쓰는 단말 전용 앱입니다. 로그인은 선택 사항이고, 로그인하지 않아도 모든 기능을 그대로 쓸 수 있습니다.

## 로그인 / 클라우드 백업 설정

수면 데이터는 기본적으로 휴대폰 안에만 저장됩니다 (가장 사생활 보호가 강한 상태). 여러 기기에서 보거나 기기 변경 시 백업하려는 경우에만 아래를 설정하세요.

1. `.env.example`을 `.env`로 복사하고 값을 채웁니다 (`.env`는 git에 올라가지 않습니다).
2. **Firebase**: [Firebase 콘솔](https://console.firebase.google.com)에서 프로젝트 생성 → 웹 앱 추가 → 나온 설정값을 `EXPO_PUBLIC_FIREBASE_*`에 입력. Authentication에서 Google 로그인을 켜면 `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`가 같이 발급됩니다.
3. **Firestore 보안 규칙**: Firebase 콘솔 → Firestore Database → 규칙에서 각 사용자가 자기 데이터만 읽고 쓸 수 있도록 제한하세요:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```
4. **카카오 / 네이버**: 각 개발자센터에서 앱을 등록하고 REST API 키(카카오) / Client ID(네이버)를 발급받습니다. Firebase는 카카오·네이버를 기본 지원하지 않으므로, 발급받은 코드를 검증해 Firebase 커스텀 토큰을 발급해주는 작은 서버(Cloud Functions 등)가 별도로 필요합니다 — 그 서버 주소를 `EXPO_PUBLIC_KAKAO_TOKEN_EXCHANGE_URL` / `EXPO_PUBLIC_NAVER_TOKEN_EXCHANGE_URL`에 넣으면 활성화됩니다. 이 서버가 없으면 두 로그인 버튼은 계속 "설정 필요" 상태로 남습니다.
5. iOS에 소셜 로그인을 하나라도 넣을 경우, 애플 심사 규정상 **Apple로 로그인**도 함께 제공해야 합니다.

관련 코드: `src/lib/firebase.ts`, `src/context/AuthContext.tsx`, `src/lib/cloudSync.ts`, `src/screens/AccountScreen.tsx`.

## 개발 환경 실행

```bash
npm install
npm run start   # Expo 개발 서버 실행, QR코드를 Expo Go 앱으로 스캔
npm run ios     # macOS + Xcode 필요
npm run android # Android 스튜디오 또는 연결된 기기/에뮬레이터 필요
```

가장 빠르게 확인하는 방법은 휴대폰에 **Expo Go** 앱을 설치하고 `npm run start`로 뜨는 QR코드를 스캔하는 것입니다.

사운드 에셋을 다시 생성하려면:

```bash
node scripts/generate-sounds.js
```

## 기술 스택

- Expo (React Native, TypeScript)
- `@react-navigation` (bottom tabs)
- `expo-audio` — 사운드 재생
- `expo-notifications` — 스마트 알람 로컬 알림
- `@react-native-async-storage/async-storage` — 로컬 데이터 저장
- `firebase` (Auth + Firestore) — 로그인, 클라우드 백업
- `expo-auth-session` — 구글/카카오/네이버 OAuth 로그인
