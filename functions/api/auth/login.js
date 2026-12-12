import { cleanText, fail, json } from "../../_shared/http.js";
import { enforceRateLimit } from "../../_shared/security.js";

export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    if (!await enforceRateLimit(context, null, "login", 10, 900)) {
      return fail("로그인 시도가 너무 많습니다. 잠시 후 다시 시도해 주세요.", 429);
    }
    const input = await request.json();
    const response = await fetch(`${env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: {
        apikey: env.SUPABASE_PUBLISHABLE_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email: cleanText(input.email, 200),
        password: String(input.password || "")
      })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) return fail("이메일 또는 비밀번호를 확인해 주세요.", 401);
    return json({
      access_token: payload.access_token,
      refresh_token: payload.refresh_token,
      expires_in: payload.expires_in,
      user: { id: payload.user?.id, email: payload.user?.email }
    });
  } catch (error) {
    return fail(error.message, 500);
  }
}
