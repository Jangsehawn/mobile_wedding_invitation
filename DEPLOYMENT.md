# Wedding Quest 배포 안내

현재 프로젝트는 `localhost`에서만 로컬 저장 방식을 사용한다. Cloudflare 등 외부 도메인에서는 클라우드 API 연결을 필수로 사용하며, API가 실패하면 RSVP·사진 접수를 중지하고 장애 안내를 표시한다.

## 구성

- 정적 화면과 게임: Cloudflare Pages
- API: Cloudflare Pages Functions (`functions/`)
- RSVP, 관리자, 파일 메타데이터: Supabase PostgreSQL/Auth
- 웨딩 사진, 하객 사진, MP3: Cloudflare R2
- 현재 청첩장 식별자: `sehwan-jayoung`

DB에는 처음부터 `wedding_id`를 저장한다. 현재는 세환·자영 청첩장 하나만 운영하지만 나중에 다른 청첩장을 추가해도 테이블을 다시 설계할 필요가 없다.

## 1. Supabase

1. Supabase 프로젝트를 만든다.
2. SQL Editor에서 아래 파일을 번호 순서대로 실행한다.

```text
supabase/migrations/001_wedding_quest.sql
supabase/migrations/002_production_hardening.sql
```
3. Authentication에서 관리자 이메일/비밀번호 사용자를 만든다.
4. 생성된 사용자의 UUID로 아래 SQL을 한 번 실행한다.

```sql
insert into public.wedding_members (wedding_id, user_id, role)
values (
  '11111111-1111-4111-8111-111111111111',
  'AUTH_USER_UUID',
  'owner'
);
```

5. Project Settings의 API에서 Project URL, publishable key, secret key를 준비한다.

Secret key는 브라우저 코드나 Git에 넣지 않는다. Cloudflare 환경 변수에만 저장한다.

## 2. Cloudflare R2

다음 버킷을 만든다.

- 운영: `wedding-quest-media`
- 미리보기: `wedding-quest-media-preview`

Pages 프로젝트의 Settings > Bindings에서 R2 바인딩 이름을 `MEDIA`로 설정한다. 버킷 자체를 공개할 필요는 없다. 공개 승인된 파일만 `/media/*` Function이 전달한다.

## 3. Cloudflare Pages

프로젝트 루트를 Git 저장소에 연결하거나 Wrangler로 배포한다. 빌드 명령은 비워 두고, 출력 디렉터리는 `.`을 사용한다.

Production과 Preview 환경에 아래 변수를 각각 등록한다.

```text
SUPABASE_URL=https://PROJECT_REF.supabase.co
SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...
RATE_LIMIT_SALT=충분히-긴-무작위-문자열
WEDDING_SLUG=sehwan-jayoung
```

`RATE_LIMIT_SALT`는 IP 원문을 저장하지 않고 요청 제한용 식별값을 해시할 때 사용한다. secret key와 salt는 암호화된 환경 변수로 등록하고 Git에 커밋하지 않는다.

Wrangler로 로컬 Functions까지 확인할 때는 `.dev.vars.example`을 `.dev.vars`로 복제한 뒤 실제 값을 채운다.

```bash
npx wrangler pages dev .
```

배포는 기존 Pages 프로젝트가 만들어진 뒤 실행한다.

```bash
npx wrangler pages deploy . --project-name wedding-quest
```

## 4. 배포 후 점검

1. `/api/health`가 `{"status":"ok","configured":true}`를 반환하는지 확인한다.
2. 모바일에서 RSVP를 한 건 등록하고 관리자 화면에서 보이는지 확인한다.
3. 사진 방명록에서 사진을 등록하고 승인 전에는 공개되지 않는지 확인한다.
4. 관리자 승인 후 사진이 갤러리에 보이는지 확인한다.
5. 관리자에서 MP3와 웨딩 사진을 바꾼 뒤 다른 기기에서도 같은 파일이 보이는지 확인한다.
6. `/i/sehwan-jayoung`을 카카오톡으로 공유해 제목과 대표 이미지가 표시되는지 확인한다.
7. 관리자 로그인 후 브라우저를 한 시간 이상 유지해 세션이 자동 갱신되는지 확인한다.
8. 참석 명단 CSV가 한글이 깨지지 않고 내려받아지는지 확인한다.

로컬 주소(`localhost`, `127.0.0.1`)에서는 관리자 개발용 계정 `admin / weddingquest`를 사용한다. 외부 도메인에서는 API 연결이 실패해도 로컬 모드로 전환하지 않으며 Supabase Auth 계정만 사용할 수 있다.

## 5. 운영 점검

- Cloudflare Pages 배포 로그와 Functions 오류를 확인한다.
- Supabase DB 백업 정책을 설정한다.
- `request_events`의 오래된 행은 주기적으로 삭제한다.
- 고지한 보관 기한 이후 RSVP, 하객 사진, R2 객체를 삭제한다.
- 최종 도메인이 정해진 뒤 QR 코드는 `/i/sehwan-jayoung` 주소로 생성한다.
