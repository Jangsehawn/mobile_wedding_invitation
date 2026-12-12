import { cleanText, fail, json } from "../../_shared/http.js";

export async function onRequestPost({ request, env }) {
  try {
    const input = await request.json();
    const refreshToken = cleanText(input.refreshToken, 2048);
    if (!refreshToken) return fail("로그인 세션이 만료되었습니다.", 401);
    const response = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ refresh_token: refreshToken })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) return fail("로그인 세션이 만료되었습니다.", 401);
    return json({
      access_token: payload.access_token,
      refresh_token: payload.refresh_token,
      expires_in: payload.expires_in
    });
  } catch (_error) {
    return fail("로그인 세션이 만료되었습니다.", 401);
  }
}
