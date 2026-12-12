import { cleanText, fail, json } from "../_shared/http.js";
import { getPublishedWedding, supabase } from "../_shared/supabase.js";
import { enforceRateLimit, validSubmission } from "../_shared/security.js";

const SIDES = new Set(["신랑측", "신부측"]);
const ATTENDING = new Set(["참석", "불참", "미정"]);
const MEALS = new Set(["식사함", "식사 안 함", "미정"]);

export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const input = await request.json();
    const wedding = await getPublishedWedding(env, cleanText(input.slug, 80));
    if (!wedding) return fail("공개된 청첩장을 찾을 수 없습니다.", 404);
    if (!validSubmission(input)) return fail("요청을 다시 확인해 주세요.");
    if (input.privacyConsent !== "true") return fail("개인정보 수집·이용 동의가 필요합니다.");
    const row = {
      wedding_id: wedding.id,
      name: cleanText(input.name, 60),
      side: cleanText(input.side, 10),
      attending: cleanText(input.attending, 10),
      meal: cleanText(input.meal, 20),
      companions: Math.max(0, Math.min(20, Number(input.companions) || 0)),
      message: cleanText(input.message, 500),
      privacy_consent_at: new Date().toISOString()
    };
    if (!row.name || !SIDES.has(row.side) || !ATTENDING.has(row.attending) || !MEALS.has(row.meal)) {
      return fail("참석 정보를 확인해 주세요.");
    }
    if (!await enforceRateLimit(context, wedding.id, "rsvp", 5, 3600)) {
      return fail("참석 응답 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.", 429);
    }
    const inserted = await supabase(env, "/rest/v1/rsvps", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(row)
    });
    return json({ rsvp: inserted[0] }, { status: 201 });
  } catch (error) {
    return fail(error.message, 500);
  }
}
