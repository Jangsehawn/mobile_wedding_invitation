# Wedding Quest

> 우리의 결혼식을 하나의 게임처럼 경험하다.

Wedding Quest는 모바일 청첩장, 하객 참여형 사진 방명록, 음악과 함께 진행되는 인터랙티브 스토리를 하나로 구성한 웨딩 웹 프로젝트입니다.

- 결혼 전: 예식 정보와 참석 여부를 전달하는 모바일 청첩장
- 결혼식 당일: 하객이 사진과 메시지를 남기는 참여형 플랫폼
- 결혼 후: 승인된 사진과 추억을 모아 보는 디지털 아카이브

현재는 세환·자영의 청첩장을 운영하는 단일 프로젝트이며, 데이터에는 `wedding_id`를 사용해 이후 확장할 수 있도록 구성했습니다.

## 화면

<p align="center">
  <img src="screenshots/public-390-v2.png" width="280" alt="Wedding Quest 모바일 청첩장" />
  <img src="screenshots/mobile-game-chapter22-v26.png" width="280" alt="우리들의 이야기 게임 화면" />
</p>

## 주요 기능

### 모바일 청첩장

- 신랑·신부 이름, 예식 날짜, 장소와 실시간 D-day 표시
- 웨딩 사진 갤러리와 전체 사진 썸네일 탐색
- 카카오맵·네이버지도 연결 및 교통·주차 안내
- 참석 여부와 식사 여부 접수
- 계좌번호 복사
- PWA 및 360px, 390px, 430px 모바일 화면 대응

### 사진 방명록

- 로그인 없이 사진 여러 장과 축하 메시지 등록
- 신부 레전드 컷, 자유사진, 오늘의 감동 분류
- 공개 여부 선택
- 관리자 승인 후 공개 갤러리에 노출

### 우리들의 이야기

- 세환 시점과 자영 시점 선택
- 실제 배경음악과 가사 타임코드에 맞춘 자동 장면 전환
- 가사를 노래방 형식으로 표시
- 35개 장면과 시점별 이미지·독백
- 음악 종료 후 예식 안내 엔딩으로 전환

### 관리자

- 이메일과 비밀번호 로그인
- access token 만료 전 자동 세션 갱신
- RSVP 조회
- 참석 명단 CSV 다운로드
- 하객 사진 승인 및 삭제
- 웨딩 갤러리 사진 최대 30장 관리
- MP3 배경음악 변경

### 운영 보호

- 외부 배포 환경에서 API 장애 시 로컬 저장으로 잘못 전환하지 않음
- 개인정보 수집 및 사진 공개 동의 기록
- IP 원문을 저장하지 않는 해시 기반 요청 제한
- 파일 확장자가 아닌 실제 파일 헤더 검증
- 관리자 승인·삭제·미디어 변경 감사 로그
- CSP와 브라우저 보안 헤더

## 기술 구성

| 영역 | 기술 |
| --- | --- |
| 화면 | HTML, CSS, Vanilla JavaScript |
| 애니메이션 | CSS, Intersection Observer |
| PWA | Web App Manifest, Service Worker |
| API | Cloudflare Pages Functions |
| DB·인증 | Supabase PostgreSQL, Supabase Auth |
| 사진·음악 | Cloudflare R2 |
| 배포 | Cloudflare Pages |

```mermaid
flowchart LR
  A[모바일 브라우저] --> B[Cloudflare Pages]
  B --> C[Pages Functions /api]
  C --> D[Supabase DB/Auth]
  C --> E[Cloudflare R2]
```

`localhost`에서는 `localStorage`와 `IndexedDB`를 사용합니다. 외부 도메인에서는 Supabase와 R2 API 연결을 필수로 사용하며, 서버 연결 실패 시 로컬 저장으로 잘못 전환하지 않습니다.

## 로컬 실행

별도의 빌드 과정 없이 정적 서버로 실행할 수 있습니다.

```bash
python3 -m http.server 4180
```

브라우저에서 [http://127.0.0.1:4180](http://127.0.0.1:4180)을 엽니다.

로컬 개발 모드의 관리자 계정은 다음과 같습니다.

```text
아이디: admin
비밀번호: weddingquest
```

이 계정은 로컬 UI 확인용입니다. 공개 배포에서는 사용하지 않으며, Supabase Auth에서 만든 관리자 이메일과 비밀번호로 로그인합니다.

## 설정 변경

커플, 예식, 장소, 계좌와 기본 미디어 정보는 `wedding-config.js`에서 관리합니다.

```js
window.WQ_WEDDING = {
  slug: "sehwan-jayoung",
  couple: { /* 신랑·신부 정보 */ },
  wedding: { /* 날짜와 시간 */ },
  venue: { /* 예식장과 교통 정보 */ },
  accounts: [ /* 계좌 목록 */ ],
  media: { /* 대표 사진과 BGM */ }
};
```

게임 가사와 장면 시간은 `assets/wedding-quest-cues.json`, 장면 구성은 `app.js`에서 관리합니다.

## 클라우드 배포

다음 단계는 Supabase 프로젝트와 Cloudflare Pages/R2 리소스를 만든 뒤 환경 변수를 연결하는 작업입니다.

1. Supabase 프로젝트를 만들고 `supabase/migrations/001_wedding_quest.sql`, `002_production_hardening.sql`을 순서대로 실행합니다.
2. Supabase Auth에서 관리자 이메일·비밀번호 계정을 만듭니다.
3. Cloudflare R2에 운영 및 미리보기 버킷을 만듭니다.
4. 이 GitHub 저장소를 Cloudflare Pages 프로젝트에 연결합니다.
5. Pages에 R2 `MEDIA` 바인딩과 Supabase 환경 변수를 설정합니다.
6. RSVP, 사진 등록·승인, MP3 변경을 모바일에서 검수합니다.

필요한 환경 변수는 다음과 같습니다.

```text
SUPABASE_URL=https://PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
RATE_LIMIT_SALT=충분히-긴-무작위-문자열
WEDDING_SLUG=sehwan-jayoung
```

`SUPABASE_SECRET_KEY`는 브라우저 코드나 GitHub 저장소에 커밋하지 않고 Cloudflare 환경 변수에만 저장해야 합니다. 자세한 과정은 [DEPLOYMENT.md](DEPLOYMENT.md)를 참고하세요.

## 프로젝트 구조

```text
.
├── index.html                     # 청첩장·게임·관리자 화면
├── styles.css                    # 반응형 UI와 애니메이션
├── app.js                        # 화면 상태와 게임 로직
├── wedding-config.js             # 커플·예식 설정
├── cloud-client.js               # 브라우저 API 클라이언트
├── assets/                       # 웨딩 사진, 게임 장면, MP3
├── functions/                    # Cloudflare Pages Functions
├── supabase/migrations/          # DB 스키마와 초기 데이터
├── wrangler.jsonc                # Cloudflare/R2 설정
└── DEPLOYMENT.md                 # 배포 절차
```

## 운영 시 주의사항

- 실제 Supabase secret key와 관리자 비밀번호를 저장소에 올리지 않습니다.
- 하객 사진은 관리자 승인 전 R2의 비공개 경로에 저장됩니다.
- 승인된 공개 사진만 `/media/*` 경로로 전달됩니다.
- 배포 전 `wedding-config.js`의 예식 정보와 계좌 정보를 다시 확인합니다.
- 사진과 MP3 용량은 모바일 데이터 사용량에 직접 영향을 주므로 압축본을 사용합니다.

