const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || "";
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY") || "";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const PUBLIC_BUCKET = "wedding-public";
const PRIVATE_BUCKET = "wedding-private";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS"
};

function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });
}

function fail(message: string, status = 400) {
  if (status >= 500) console.error("Wedding Quest API error", message);
  return json({ error: status >= 500 ? "서버에서 요청을 처리하지 못했습니다." : message }, status);
}

function cleanText(value: unknown, maxLength: number) {
  return String(value || "").trim().slice(0, maxLength);
}

function bearerToken(request: Request) {
  const value = request.headers.get("Authorization") || "";
  return value.startsWith("Bearer ") ? value.slice(7) : "";
}

function serviceHeaders(extra: HeadersInit = {}) {
  return { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json", ...extra };
}

async function db(path: string, options: RequestInit = {}) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1${path}`, {
    ...options,
    headers: { ...serviceHeaders(), ...(options.headers || {}) }
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || payload?.error_description || "데이터 요청에 실패했습니다.");
  return payload;
}

async function getWedding(slug: string) {
  const rows = await db(`/weddings?slug=eq.${encodeURIComponent(slug)}&status=eq.published&select=id,slug,status,config,published_at&limit=1`);
  return rows[0] || null;
}

async function requireMember(request: Request, weddingId: string) {
  const token = bearerToken(request);
  if (!token) return { ok: false, status: 401 };
  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` }
  });
  if (!response.ok) return { ok: false, status: 401 };
  const user = await response.json();
  const rows = await db(`/wedding_members?wedding_id=eq.${weddingId}&user_id=eq.${user.id}&select=role&limit=1`);
  return rows[0] ? { ok: true, user, role: rows[0].role } : { ok: false, status: 403 };
}

function validSubmission(values: Record<string, unknown>) {
  const loadedAt = Number(values.loadedAt);
  const elapsed = Date.now() - loadedAt;
  return !String(values.website || "").trim() && Number.isFinite(loadedAt) && elapsed >= 1500 && elapsed <= 86400000;
}

async function fingerprint(request: Request) {
  const address = request.headers.get("x-forwarded-for")?.split(",")[0] || request.headers.get("cf-connecting-ip") || "unknown";
  const agent = request.headers.get("user-agent") || "unknown";
  const source = new TextEncoder().encode(`${SERVICE_KEY.slice(-24)}:${address}:${agent.slice(0, 120)}`);
  const digest = await crypto.subtle.digest("SHA-256", source);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function rateLimit(request: Request, weddingId: string | null, action: string, maximum: number, seconds: number) {
  const key = await fingerprint(request);
  const since = new Date(Date.now() - seconds * 1000).toISOString();
  const weddingFilter = weddingId ? `eq.${weddingId}` : "is.null";
  const rows = await db(`/request_events?wedding_id=${weddingFilter}&fingerprint=eq.${key}&action=eq.${action}&created_at=gte.${encodeURIComponent(since)}&select=id&limit=${maximum}`);
  if (rows.length >= maximum) return false;
  await db("/request_events", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ wedding_id: weddingId, fingerprint: key, action })
  });
  return true;
}

async function detectFileType(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const matches = (signature: number[], offset = 0) => signature.every((value, index) => bytes[index + offset] === value);
  if (matches([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (matches([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (matches([0x52, 0x49, 0x46, 0x46]) && matches([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  if (matches([0x49, 0x44, 0x33]) || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) return "audio/mpeg";
  return null;
}

function publicUrl(objectKey: string) {
  return `${SUPABASE_URL}/storage/v1/object/public/${PUBLIC_BUCKET}/${objectKey}`;
}

async function upload(bucket: string, objectKey: string, file: Blob, mimeType: string, upsert = false) {
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${objectKey}`, {
    method: "POST",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": mimeType,
      "x-upsert": String(upsert),
      "Cache-Control": bucket === PUBLIC_BUCKET ? "31536000" : "0"
    },
    body: file
  });
  if (!response.ok) throw new Error((await response.json().catch(() => ({})))?.message || "파일 저장에 실패했습니다.");
}

async function download(bucket: string, objectKey: string) {
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/authenticated/${bucket}/${objectKey}`, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` }
  });
  return response.ok ? response : null;
}

async function removeObject(bucket: string, objectKey: string) {
  await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}`, {
    method: "DELETE",
    headers: serviceHeaders(),
    body: JSON.stringify({ prefixes: [objectKey] })
  });
}

async function audit(member: any, weddingId: string, action: string, targetType: string, targetId: string | null = null, detail = {}) {
  try {
    await db("/admin_audit_logs", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ wedding_id: weddingId, actor_user_id: member.user.id, action, target_type: targetType, target_id: targetId, detail })
    });
  } catch (error) {
    console.error("Failed to write audit log", error);
  }
}

function routePath(url: URL) {
  return url.pathname.replace(/^.*\/wedding-api/, "") || "/";
}

async function handlePublic(request: Request, path: string) {
  const url = new URL(request.url);
  if (request.method === "GET" && path === "/health") return json({ status: "ok", configured: true });

  const weddingMatch = path.match(/^\/weddings\/([^/]+)$/);
  if (request.method === "GET" && weddingMatch) {
    const wedding = await getWedding(decodeURIComponent(weddingMatch[1]));
    if (!wedding) return fail("공개된 청첩장을 찾을 수 없습니다.", 404);
    const [media, photos] = await Promise.all([
      db(`/media_assets?wedding_id=eq.${wedding.id}&status=eq.approved&select=id,media_type,public_url,sort_order,mime_type&order=sort_order.asc`),
      db(`/photo_submissions?wedding_id=eq.${wedding.id}&status=eq.approved&is_public=eq.true&select=id,name,category,caption,public_url,created_at&order=created_at.desc&limit=100`)
    ]);
    return json({ wedding, media, photos });
  }

  if (request.method === "POST" && path === "/rsvps") {
    const input = await request.json();
    const wedding = await getWedding(cleanText(input.slug, 80));
    if (!wedding) return fail("공개된 청첩장을 찾을 수 없습니다.", 404);
    if (!validSubmission(input) || input.privacyConsent !== "true") return fail("개인정보 수집·이용 동의를 확인해 주세요.");
    const row = {
      wedding_id: wedding.id,
      name: cleanText(input.name, 60), side: cleanText(input.side, 10),
      attending: cleanText(input.attending, 10), meal: cleanText(input.meal, 20),
      companions: Math.max(0, Math.min(20, Number(input.companions) || 0)),
      message: cleanText(input.message, 500), privacy_consent_at: new Date().toISOString()
    };
    if (!row.name || !["신랑측", "신부측"].includes(row.side) || !["참석", "불참", "미정"].includes(row.attending) || !["식사함", "식사 안 함", "미정"].includes(row.meal)) return fail("참석 정보를 확인해 주세요.");
    if (!await rateLimit(request, wedding.id, "rsvp", 5, 3600)) return fail("참석 응답 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.", 429);
    const inserted = await db("/rsvps", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(row) });
    return json({ rsvp: inserted[0] }, 201);
  }

  if (request.method === "POST" && path === "/photos") {
    const form = await request.formData();
    const wedding = await getWedding(cleanText(form.get("slug"), 80));
    if (!wedding) return fail("공개된 청첩장을 찾을 수 없습니다.", 404);
    const values = Object.fromEntries(form.entries());
    if (!validSubmission(values) || String(form.get("privacyConsent")) !== "true") return fail("사진 저장 동의를 확인해 주세요.");
    const isPublic = String(form.get("isPublic")) === "true";
    if (isPublic && String(form.get("publicationConsent")) !== "true") return fail("사진 공개 동의가 필요합니다.");
    const file = form.get("photo");
    const category = cleanText(form.get("category"), 20);
    const name = cleanText(form.get("name"), 60);
    if (!(file instanceof File) || file.size > 10485760 || !name || !["bride", "free", "touching"].includes(category)) return fail("사진 정보와 10MB 파일 제한을 확인해 주세요.");
    const mimeType = await detectFileType(file);
    if (!mimeType || !["image/jpeg", "image/png", "image/webp"].includes(mimeType)) return fail("JPG, PNG, WebP 이미지만 올릴 수 있습니다.");
    if (!await rateLimit(request, wedding.id, "photo", 20, 3600)) return fail("사진 등록 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.", 429);
    const extension = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[mimeType];
    const id = crypto.randomUUID();
    const objectKey = `${wedding.id}/guest/${id}.${extension}`;
    await upload(PRIVATE_BUCKET, objectKey, file, mimeType);
    const row = {
      id, wedding_id: wedding.id, name, category, caption: cleanText(form.get("caption"), 120),
      is_public: isPublic, object_key: objectKey, mime_type: mimeType, byte_size: file.size,
      privacy_consent_at: new Date().toISOString(), publication_consent_at: isPublic ? new Date().toISOString() : null
    };
    const inserted = await db("/photo_submissions", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(row) });
    return json({ photo: inserted[0] }, 201);
  }

  if (request.method === "POST" && path === "/auth/login") {
    if (!await rateLimit(request, null, "login", 10, 900)) return fail("로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.", 429);
    const input = await request.json();
    const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST", headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanText(input.email, 200), password: String(input.password || "") })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) return fail("이메일 또는 비밀번호를 확인해 주세요.", 401);
    return json({ access_token: payload.access_token, refresh_token: payload.refresh_token, expires_in: payload.expires_in, user: { id: payload.user?.id, email: payload.user?.email } });
  }

  if (request.method === "POST" && path === "/auth/refresh") {
    const input = await request.json();
    const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST", headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: cleanText(input.refreshToken, 2048) })
    });
    const payload = await response.json().catch(() => ({}));
    return response.ok
      ? json({ access_token: payload.access_token, refresh_token: payload.refresh_token, expires_in: payload.expires_in })
      : fail("로그인 세션이 만료되었습니다.", 401);
  }

  if (request.method === "GET" && path === "/admin/dashboard") {
    const wedding = await getWedding(url.searchParams.get("slug") || "");
    if (!wedding) return fail("청첩장을 찾을 수 없습니다.", 404);
    const member: any = await requireMember(request, wedding.id);
    if (!member.ok) return fail(member.status === 401 ? "로그인이 필요합니다." : "관리자 권한이 없습니다.", member.status);
    const [rsvps, photos] = await Promise.all([
      db(`/rsvps?wedding_id=eq.${wedding.id}&select=*&order=created_at.desc`),
      db(`/photo_submissions?wedding_id=eq.${wedding.id}&select=*&order=created_at.desc`)
    ]);
    return json({ wedding, role: member.role, rsvps, photos });
  }

  return null;
}

async function handlePhotos(request: Request, path: string) {
  const fileMatch = path.match(/^\/admin\/photos\/([^/]+)\/file$/);
  const photoMatch = path.match(/^\/admin\/photos\/([^/]+)$/);
  const id = fileMatch?.[1] || photoMatch?.[1];
  if (!id) return null;
  const rows = await db(`/photo_submissions?id=eq.${encodeURIComponent(id)}&select=*&limit=1`);
  const photo = rows[0];
  if (!photo) return fail("사진을 찾을 수 없습니다.", 404);
  const member: any = await requireMember(request, photo.wedding_id);
  if (!member.ok) return fail(member.status === 401 ? "로그인이 필요합니다." : "관리자 권한이 없습니다.", member.status);

  if (request.method === "GET" && fileMatch) {
    const object = await download(photo.status === "approved" ? PUBLIC_BUCKET : PRIVATE_BUCKET, photo.object_key);
    if (!object) return fail("파일을 찾을 수 없습니다.", 404);
    return new Response(object.body, { headers: { ...corsHeaders, "Content-Type": photo.mime_type, "Cache-Control": "private, no-store" } });
  }

  if (request.method === "PATCH" && photoMatch) {
    const source = await download(PRIVATE_BUCKET, photo.object_key);
    if (!source) return fail("원본 파일을 찾을 수 없습니다.", 404);
    const publicKey = `${photo.wedding_id}/guest/${photo.id}.${photo.object_key.split(".").pop()}`;
    await upload(PUBLIC_BUCKET, publicKey, await source.blob(), photo.mime_type, true);
    await removeObject(PRIVATE_BUCKET, photo.object_key);
    const updated = await db(`/photo_submissions?id=eq.${photo.id}`, {
      method: "PATCH", headers: { Prefer: "return=representation" },
      body: JSON.stringify({ status: "approved", object_key: publicKey, public_url: publicUrl(publicKey), approved_at: new Date().toISOString() })
    });
    await audit(member, photo.wedding_id, "photo.approve", "photo", photo.id);
    return json({ photo: updated[0] });
  }

  if (request.method === "DELETE" && photoMatch) {
    await removeObject(photo.status === "approved" ? PUBLIC_BUCKET : PRIVATE_BUCKET, photo.object_key);
    await db(`/photo_submissions?id=eq.${photo.id}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    await audit(member, photo.wedding_id, "photo.delete", "photo", photo.id);
    return json({ deleted: true });
  }
  return fail("지원하지 않는 요청입니다.", 405);
}

async function handleMedia(request: Request, path: string) {
  if (path !== "/admin/media" || !["POST", "DELETE"].includes(request.method)) return null;
  const url = new URL(request.url);
  const form = request.method === "POST" ? await request.formData() : null;
  const wedding = await getWedding(cleanText(form?.get("slug") || url.searchParams.get("slug"), 80));
  if (!wedding) return fail("청첩장을 찾을 수 없습니다.", 404);
  const member: any = await requireMember(request, wedding.id);
  if (!member.ok) return fail(member.status === 401 ? "로그인이 필요합니다." : "관리자 권한이 없습니다.", member.status);
  const type = cleanText(form?.get("type") || url.searchParams.get("type"), 20);
  if (!["gallery", "bgm"].includes(type)) return fail("미디어 종류를 확인해 주세요.");

  if (request.method === "DELETE") {
    const rows = await db(`/media_assets?wedding_id=eq.${wedding.id}&media_type=eq.${type}&select=id,object_key`);
    await Promise.all(rows.map((row: any) => removeObject(PUBLIC_BUCKET, row.object_key)));
    await db(`/media_assets?wedding_id=eq.${wedding.id}&media_type=eq.${type}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    await audit(member, wedding.id, "media.reset", type);
    return json({ deleted: true });
  }

  const file = form?.get("file");
  const max = type === "bgm" ? 12582912 : 8388608;
  if (!(file instanceof File) || file.size > max) return fail("업로드할 파일 형식이나 크기를 확인해 주세요.");
  const mimeType = await detectFileType(file);
  if (!mimeType || (type === "bgm" ? mimeType !== "audio/mpeg" : !["image/jpeg", "image/png", "image/webp"].includes(mimeType))) return fail("파일의 실제 형식을 확인해 주세요.");
  const extension = type === "bgm" ? "mp3" : ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" } as Record<string, string>)[mimeType];
  let objectKey = "";
  if (type === "gallery") {
    const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
    const contentHash = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
    objectKey = `${wedding.id}/gallery/${contentHash}.${extension}`;
    const existing = await db(`/media_assets?object_key=eq.${encodeURIComponent(objectKey)}&select=*&limit=1`);
    if (existing[0]) return json({ media: existing[0], duplicate: true });
    const gallery = await db(`/media_assets?wedding_id=eq.${wedding.id}&media_type=eq.gallery&select=id`);
    if (gallery.length >= 30) return fail("사진은 최대 30장까지 등록할 수 있습니다.", 409);
  }
  if (type === "bgm") {
    const old = await db(`/media_assets?wedding_id=eq.${wedding.id}&media_type=eq.bgm&select=id,object_key`);
    await Promise.all(old.map((row: any) => removeObject(PUBLIC_BUCKET, row.object_key)));
    await db(`/media_assets?wedding_id=eq.${wedding.id}&media_type=eq.bgm`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    objectKey = `${wedding.id}/bgm/${crypto.randomUUID()}.${extension}`;
  }
  const id = crypto.randomUUID();
  await upload(PUBLIC_BUCKET, objectKey, file, mimeType);
  const row = { id, wedding_id: wedding.id, media_type: type, object_key: objectKey, public_url: publicUrl(objectKey), mime_type: mimeType, byte_size: file.size, sort_order: Math.max(0, Number(form?.get("sortOrder")) || 0), status: "approved" };
  const inserted = await db("/media_assets", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify(row) });
  await audit(member, wedding.id, "media.upload", type, id, { byteSize: file.size });
  return json({ media: inserted[0] }, 201);
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
  if (!SUPABASE_URL || !ANON_KEY || !SERVICE_KEY) return fail("Supabase 환경 변수가 설정되지 않았습니다.", 500);
  const path = routePath(new URL(request.url));
  try {
    return await handlePublic(request, path)
      || await handlePhotos(request, path)
      || await handleMedia(request, path)
      || fail("요청한 API 경로를 찾을 수 없습니다.", 404);
  } catch (error) {
    return fail(error instanceof Error ? error.message : "알 수 없는 오류", 500);
  }
});
