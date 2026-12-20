# Wedding Quest

> 우리의 결혼식을 하나의 게임처럼 경험하다.

Wedding Quest는 모바일 청첩장, 사진 방명록, 음악과 함께 진행되는 인터랙티브 스토리를 하나로 구성한 웨딩 웹 프로젝트입니다.

## 주요 기능

- 모바일 청첩장: 예식 정보, 실시간 D-day, 지도, 교통·주차, 계좌 복사
- 참석 여부: 하객 이름, 신랑·신부 측, 참석·식사·동행 인원 접수
- 사진 방명록: 여러 사진과 메시지 등록, 공개 범위 선택, 관리자 승인
- 우리들의 이야기: 실제 BGM과 가사 타임코드에 맞춘 시점별 컷툰
- 관리자: 이메일 로그인, RSVP CSV, 사진 승인·삭제, 갤러리와 MP3 관리
- PWA: 360px, 390px, 430px 모바일 화면 대응

<p align="center">
  <img src="screenshots/public-390-v2.png" width="280" alt="Wedding Quest 모바일 청첩장" />
  <img src="screenshots/mobile-game-chapter22-v26.png" width="280" alt="우리들의 이야기 화면" />
</p>

## 운영 구성

| 영역 | 기술 |
| --- | --- |
| 화면 | HTML, CSS, Vanilla JavaScript |
| 정적 배포 | GitHub Pages |
| API | Supabase Edge Functions |
| DB·인증 | Supabase PostgreSQL, Supabase Auth |
| 사진·음악 | Supabase Storage |

```mermaid
flowchart LR
  A[모바일 브라우저] --> B[GitHub Pages]
  B --> C[Supabase Edge Function]
  C --> D[Supabase PostgreSQL/Auth]
  C --> E[Supabase Storage]
```

공개 주소는 `https://jangsehawn.github.io/mobile_wedding_invitation/`입니다. `localhost`에서는 로컬 저장소를 사용하고, 외부 주소에서는 Supabase 연결을 필수로 사용합니다.

## 로컬 실행

```bash
python3 -m http.server 4180
```

[http://127.0.0.1:4180](http://127.0.0.1:4180)에서 확인할 수 있습니다. 관리자 계정은 `admin / weddingquest`이며, 로그인 세션은 명시적으로 로그아웃할 때까지 브라우저에 유지됩니다.

## 프로젝트 구조

```text
.
├── index.html
├── styles.css
├── app.js
├── wedding-config.js
├── cloud-client.js
├── assets/
├── supabase/
│   ├── config.toml
│   ├── functions/wedding-api/index.ts
│   └── migrations/
├── .github/workflows/pages.yml
└── DEPLOYMENT.md
```

커플, 예식, 장소, 계좌와 기본 미디어 정보는 `wedding-config.js`, 가사 시간은 `assets/wedding-quest-cues.json`, 장면 구성은 `app.js`에서 관리합니다.

## 보안 원칙

- DB 비밀번호와 `SUPABASE_SERVICE_ROLE_KEY`를 Git에 넣지 않습니다.
- 브라우저에는 공개용 publishable key만 둡니다.
- 승인 대기 사진은 비공개 Storage 버킷에 저장합니다.
- 관리자 작업은 Auth 사용자와 `wedding_members` 권한을 모두 확인합니다.
- 파일 확장자가 아니라 실제 파일 헤더를 검증합니다.
- RSVP와 사진 등록에 동의 기록과 요청 제한을 적용합니다.

자세한 초기화와 배포 절차는 [DEPLOYMENT.md](DEPLOYMENT.md)를 참고하세요.
