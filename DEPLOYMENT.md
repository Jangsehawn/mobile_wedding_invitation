# Wedding Quest 배포 안내

운영 구성은 GitHub Pages와 Supabase만 사용한다.

- 정적 화면과 게임: GitHub Pages
- API: Supabase Edge Functions
- RSVP와 관리자 데이터: Supabase PostgreSQL/Auth
- 웨딩 사진, 하객 사진, MP3: Supabase Storage
- 공개 주소: `https://jangsehawn.github.io/mobile_wedding_invitation/`

## 1. Supabase 초기화

프로젝트 ref는 `cdaupcaukqnkfqplhkro`다. 아래 마이그레이션을 번호 순서대로 적용한다.

```text
supabase/migrations/001_wedding_quest.sql
supabase/migrations/002_production_hardening.sql
supabase/migrations/003_storage.sql
```

`003_storage.sql`은 승인된 파일용 공개 버킷 `wedding-public`과 승인 대기 파일용 비공개 버킷 `wedding-private`을 만든다.

## 2. Edge Function

`supabase/functions/wedding-api/index.ts`를 `wedding-api` 함수로 배포한다. 함수의 JWT 게이트웨이 검증은 끄고, 함수 내부에서 관리자 access token과 `wedding_members` 권한을 검증한다.

Supabase가 함수에 기본 제공하는 다음 환경 변수만 사용한다.

```text
SUPABASE_URL
SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
```

service role key와 DB 비밀번호는 브라우저 코드나 Git에 저장하지 않는다.

## 3. 관리자 계정

Supabase Authentication에서 이메일/비밀번호 사용자를 만든 뒤 사용자 UUID를 아래 SQL에 넣는다.

```sql
insert into public.wedding_members (wedding_id, user_id, role)
values (
  '11111111-1111-4111-8111-111111111111',
  'AUTH_USER_UUID',
  'owner'
)
on conflict (wedding_id, user_id) do update set role = excluded.role;
```

공개 페이지와 로컬 개발 모두 `admin / weddingquest`를 사용한다. 공개 페이지에서는 `admin`이 Supabase Auth의 `admin@weddingquest.local` 계정으로 매핑되며, 갱신 토큰은 로그아웃할 때까지 브라우저에 유지된다.

## 4. GitHub Pages

`.github/workflows/pages.yml`이 `main` 브랜치 push마다 정적 파일을 배포한다. GitHub 저장소의 **Settings > Pages > Build and deployment > Source**를 `GitHub Actions`로 선택한다.

`wedding-config.js`의 `supabasePublishableKey`에는 Supabase의 publishable key만 넣을 수 있다. 이 키는 공개 클라이언트용이며, service role key는 절대 넣지 않는다.

## 5. 배포 후 점검

1. Edge Function의 `/health`가 `{"status":"ok","configured":true}`를 반환하는지 확인한다.
2. 공개 URL에서 청첩장과 우리들의 이야기가 표시되는지 확인한다.
3. 모바일에서 참석 응답을 등록하고 관리자 화면에서 확인한다.
4. 여러 사진을 등록하고 승인 전에는 공개되지 않는지 확인한다.
5. 관리자 승인 후 공개 갤러리에서 사진이 표시되는지 확인한다.
6. 관리자에서 MP3와 웨딩 사진을 변경한 뒤 다른 기기에서도 반영되는지 확인한다.
7. 참석 명단 CSV가 한글이 깨지지 않고 내려받아지는지 확인한다.

## 운영 주의사항

- 공개 URL은 HTTPS라 모바일 카메라, PWA, 오디오 정책을 정상적으로 검수할 수 있다.
- 승인 대기 사진은 `wedding-private`, 승인된 사진과 BGM은 `wedding-public`에 저장한다.
- 고지한 보관 기한이 지나면 RSVP, 사진과 Storage 객체를 함께 삭제한다.
- DB 비밀번호, service role key, 관리자 비밀번호를 저장소에 커밋하지 않는다.
