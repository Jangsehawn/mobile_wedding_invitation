alter table public.rsvps
  add column if not exists privacy_consent_at timestamptz;

alter table public.photo_submissions
  add column if not exists privacy_consent_at timestamptz,
  add column if not exists publication_consent_at timestamptz;

create table if not exists public.request_events (
  id bigint generated always as identity primary key,
  wedding_id uuid references public.weddings(id) on delete cascade,
  fingerprint text not null check (char_length(fingerprint) = 64),
  action text not null check (action in ('rsvp', 'photo', 'login')),
  created_at timestamptz not null default now()
);

create index if not exists request_events_lookup_idx
on public.request_events (wedding_id, fingerprint, action, created_at desc);

create table if not exists public.admin_audit_logs (
  id bigint generated always as identity primary key,
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  actor_user_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_type text not null,
  target_id text,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists admin_audit_logs_wedding_created_idx
on public.admin_audit_logs (wedding_id, created_at desc);

alter table public.request_events enable row level security;
alter table public.admin_audit_logs enable row level security;

-- 브라우저 직접 접근 정책은 만들지 않는다. 두 테이블은 Pages Functions의 secret key로만 사용한다.
