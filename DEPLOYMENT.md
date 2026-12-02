# Wedding Quest 배포 안내

현재 프로젝트는 계정 키가 없으면 기존 로컬 저장 방식으로 동작하고, Cloudflare Pages 환경 변수가 설정되면 Supabase와 R2를 자동으로 사용한다.

## 구성

- 정적 화면과 게임: Cloudflare Pages
- API: Cloudflare Pages Functions (`functions/`)
- RSVP, 관리자, 파일 메타데이터: Supabase PostgreSQL/Auth
- 웨딩 사진, 하객 사진, MP3: Cloudflare R2
- 현재 청첩장 식별자: `sehwan-jayoung`

DB에는 처음부터 `wedding_id`를 저장한다. 현재는 세환·자영 청첩장 하나만 운영하지만 나중에 다른 청첩장을 추가해도 테이블을 다시 설계할 필요가 없다.

## 1. Supabase

1. Supabase 프로젝트를 만든다.
2. SQL Editor에서 `supabase/migrations/001_wedding_quest.sql`을 실행한다.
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
```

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

로컬 정적 서버만 사용할 때는 `/api/health`가 없으므로 자동으로 로컬 모드가 유지된다. 이때 관리자 개발용 계정은 기존과 동일하게 `admin / weddingquest`이며, 실제 배포에서는 Supabase Auth 계정만 사용한다.
