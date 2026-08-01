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

데이터는 기기 내 저장소(`AsyncStorage`)에 저장하는 단말 전용 MVP입니다. 계정/서버 동기화는 다음 단계입니다.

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
