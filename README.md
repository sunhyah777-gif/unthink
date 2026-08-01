# Unthink Sleep

수면 기록, 백색소음/모노럴 비트 사운드, 스마트 알람을 제공하는 Next.js 웹앱입니다.
[Sleep Tracker](https://apps.apple.com/kr/app/sleep-tracker-%EC%88%98%EB%A9%B4-%EB%B6%84%EC%84%9D-%EC%BD%94%EA%B3%A8%EC%9D%B4%EB%85%B9%EC%9D%8C/id1551928101),
[ReNight](https://apps.apple.com/kr/app/renight-%EB%82%98%EC%9D%B4%ED%8B%80%EB%A6%AC-%EA%B8%B0%EC%83%81-%EC%88%98%EB%A9%B4-%EC%95%8C%EB%9E%8C-%EB%AA%85%EC%83%81/id1619362440)
등 기존 수면 앱들의 핵심 기능(수면 분석/점수, 백색소음·모노럴 비트, 스마트 알람)을 참고해 웹 MVP로 구성했습니다.

## 기능

- **홈 대시보드** (`/`) — 최근 수면 점수, 최근 7일 추이 그래프
- **수면 기록** (`/log`) — 취침/기상 시간, 기상 컨디션, 메모 기록 (localStorage 저장)
- **사운드** (`/sounds`) — 화이트/브라운 노이즈, 빗소리, 모노럴 비트(델타·세타)를 Web Audio API로 실시간 합성 재생, 볼륨/수면 타이머 지원
- **스마트 알람** (`/alarm`) — 목표 기상 시간, 웨이크업 윈도우, 요일 반복 설정

현재는 데이터를 브라우저 `localStorage`에 저장하는 클라이언트 전용 MVP입니다. 계정/서버 동기화, 실제 백그라운드 알람(OS 알림) 연동은 다음 단계입니다.

## 개발

```bash
npm install
npm run dev
```

http://localhost:3000 에서 확인할 수 있습니다.

```bash
npm run lint   # ESLint
npm run build  # 프로덕션 빌드 검증
```

## Vercel 배포

이 저장소는 표준 Next.js(App Router) 프로젝트라 별도 설정 없이 Vercel에서 바로 인식됩니다.

1. [vercel.com/new](https://vercel.com/new) 에서 이 GitHub 저장소(`unthink`)를 Import
2. Framework Preset: **Next.js** (자동 감지)
3. Build Command / Output Directory는 기본값 그대로 두면 됩니다 (`next build`)
4. Deploy 클릭

이후 이 브랜치에 push할 때마다 Vercel이 Preview 배포를, 기본 브랜치에 머지되면 Production 배포를 자동으로 생성합니다.
