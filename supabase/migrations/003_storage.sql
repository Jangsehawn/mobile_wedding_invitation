insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('wedding-public', 'wedding-public', true, 12582912, array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg']),
  ('wedding-private', 'wedding-private', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- 업로드와 비공개 조회는 Edge Function의 service role에서만 수행한다.
-- wedding-public 버킷은 승인된 이미지와 운영 미디어 읽기만 공개한다.
