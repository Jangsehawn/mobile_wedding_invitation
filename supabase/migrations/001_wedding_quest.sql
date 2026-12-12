create extension if not exists pgcrypto;

create type public.wedding_status as enum ('draft', 'published', 'archived');
create type public.member_role as enum ('owner', 'editor');
create type public.photo_status as enum ('pending', 'approved', 'hidden');

create table public.weddings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  status public.wedding_status not null default 'draft',
  config jsonb not null default '{}'::jsonb,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.wedding_members (
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'editor',
  created_at timestamptz not null default now(),
  primary key (wedding_id, user_id)
);

create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  media_type text not null check (media_type in ('hero', 'featured', 'gallery', 'game', 'bgm', 'guest')),
  object_key text not null unique,
  public_url text,
  mime_type text not null,
  byte_size bigint not null check (byte_size >= 0),
  sort_order integer not null default 0,
  status public.photo_status not null default 'pending',
  created_at timestamptz not null default now()
);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  side text not null check (side in ('신랑측', '신부측')),
  attending text not null check (attending in ('참석', '불참', '미정')),
  meal text not null check (meal in ('식사함', '식사 안 함', '미정')),
  companions integer not null default 0 check (companions between 0 and 20),
  message text check (char_length(message) <= 500),
  created_at timestamptz not null default now()
);

create table public.photo_submissions (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  category text not null check (category in ('bride', 'free', 'touching')),
  caption text check (char_length(caption) <= 120),
  is_public boolean not null default true,
  status public.photo_status not null default 'pending',
  object_key text not null unique,
  public_url text,
  mime_type text not null,
  byte_size bigint not null check (byte_size between 1 and 10485760),
  created_at timestamptz not null default now(),
  approved_at timestamptz
);

create index rsvps_wedding_created_idx on public.rsvps (wedding_id, created_at desc);
create index photo_submissions_wedding_status_idx on public.photo_submissions (wedding_id, status, created_at desc);
create index media_assets_wedding_type_order_idx on public.media_assets (wedding_id, media_type, sort_order);

alter table public.weddings enable row level security;
alter table public.wedding_members enable row level security;
alter table public.media_assets enable row level security;
alter table public.rsvps enable row level security;
alter table public.photo_submissions enable row level security;

create policy "published weddings are public"
on public.weddings for select
to anon, authenticated
using (status = 'published' or exists (
  select 1 from public.wedding_members m
  where m.wedding_id = id and m.user_id = auth.uid()
));

create policy "members can update their wedding"
on public.weddings for update
to authenticated
using (exists (
  select 1 from public.wedding_members m
  where m.wedding_id = id and m.user_id = auth.uid()
));

create policy "members can read memberships"
on public.wedding_members for select
to authenticated
using (user_id = auth.uid());

create policy "approved media is public"
on public.media_assets for select
to anon, authenticated
using (status = 'approved' or exists (
  select 1 from public.wedding_members m
  where m.wedding_id = media_assets.wedding_id and m.user_id = auth.uid()
));

create policy "members can read rsvps"
on public.rsvps for select
to authenticated
using (exists (
  select 1 from public.wedding_members m
  where m.wedding_id = rsvps.wedding_id and m.user_id = auth.uid()
));

create policy "members can read photo submissions"
on public.photo_submissions for select
to authenticated
using (exists (
  select 1 from public.wedding_members m
  where m.wedding_id = photo_submissions.wedding_id and m.user_id = auth.uid()
));

create policy "approved public photos are public"
on public.photo_submissions for select
to anon
using (status = 'approved' and is_public = true);

insert into public.weddings (id, slug, status, config, published_at)
values (
  '11111111-1111-4111-8111-111111111111',
  'sehwan-jayoung',
  'published',
  '{
    "couple": {
      "groomFullName": "장세환",
      "groomDisplayName": "세환",
      "brideFullName": "윤자영",
      "brideDisplayName": "자영"
    },
    "wedding": {
      "dateTime": "2027-03-06T13:00:00+09:00",
      "dateLabel": "2027년 3월 6일 토요일",
      "timeLabel": "오후 1시"
    },
    "venue": {
      "name": "더에스비",
      "floor": "전문건설회관 3층",
      "address": "서울특별시 동작구 보라매로5길 15",
      "subway": "신림선 보라매병원역 2번 출구에서 건물 지하로 바로 연결",
      "parking": "전문건설회관 주차장 이용, 하객 3시간 무료"
    },
    "invitation": {
      "title": "저희 두 사람,\n같은 길을 걷습니다",
      "message": "서로의 가장 좋은 친구가 되어\n평생을 함께하기로 약속했습니다.\n소중한 날, 귀한 걸음으로 축복해 주세요.",
      "groomFamily": "장영원 문형아의 장남",
      "brideFamily": "윤종두 진미남의 장녀"
    },
    "accounts": [
      {"label": "신랑 세환", "bank": "국민", "number": "123456-78-901234"},
      {"label": "신부 자영", "bank": "신한", "number": "110-123-456789"},
      {"label": "신랑 혼주", "bank": "우리", "number": "1002-000-111222"},
      {"label": "신부 혼주", "bank": "하나", "number": "333-910012-34567"}
    ],
    "media": {
      "ogImage": "/assets/wedding-hero.jpg"
    }
  }'::jsonb,
  now()
) on conflict (id) do update set config = excluded.config, status = excluded.status;

-- 관리자 계정을 Supabase Auth에서 만든 뒤 아래 값을 실행한다.
-- insert into public.wedding_members (wedding_id, user_id, role)
-- values ('11111111-1111-4111-8111-111111111111', 'AUTH_USER_UUID', 'owner');
