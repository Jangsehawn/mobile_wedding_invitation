import { bearerToken } from "./http.js";

function baseHeaders(env, useSecret = true) {
  const key = useSecret ? env.SUPABASE_SECRET_KEY : env.SUPABASE_PUBLISHABLE_KEY;
  const headers = {
    apikey: key,
    "Content-Type": "application/json"
  };
  // Legacy anon/service_role keys are JWTs. New publishable/secret keys belong in apikey only.
  if (String(key).split(".").length === 3) headers.Authorization = `Bearer ${key}`;
  return headers;
}

export async function supabase(env, path, options = {}) {
  const response = await fetch(`${env.SUPABASE_URL}${path}`, {
    ...options,
    headers: { ...baseHeaders(env, options.useSecret !== false), ...(options.headers || {}) }
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) throw new Error(payload?.message || payload?.error_description || "데이터 요청에 실패했습니다.");
  return payload;
}

export async function getPublishedWedding(env, slug) {
  const rows = await supabase(
    env,
    `/rest/v1/weddings?slug=eq.${encodeURIComponent(slug)}&status=eq.published&select=id,slug,status,config,published_at&limit=1`
  );
  return rows[0] || null;
}

export async function requireMember(context, weddingId) {
  const token = bearerToken(context.request);
  if (!token) return { ok: false, status: 401 };
  const userResponse = await fetch(`${context.env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: context.env.SUPABASE_PUBLISHABLE_KEY,
      Authorization: `Bearer ${token}`
    }
  });
  if (!userResponse.ok) return { ok: false, status: 401 };
  const user = await userResponse.json();
  const rows = await supabase(
    context.env,
    `/rest/v1/wedding_members?wedding_id=eq.${weddingId}&user_id=eq.${user.id}&select=role&limit=1`
  );
  return rows[0]
    ? { ok: true, user, role: rows[0].role }
    : { ok: false, status: 403 };
}
