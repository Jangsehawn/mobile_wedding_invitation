import { fail, json } from "../../_shared/http.js";
import { getPublishedWedding, requireMember, supabase } from "../../_shared/supabase.js";

export async function onRequestGet(context) {
  try {
    const slug = new URL(context.request.url).searchParams.get("slug") || "";
    const wedding = await getPublishedWedding(context.env, slug);
    if (!wedding) return fail("청첩장을 찾을 수 없습니다.", 404);
    const member = await requireMember(context, wedding.id);
    if (!member.ok) return fail(member.status === 401 ? "로그인이 필요합니다." : "관리자 권한이 없습니다.", member.status);
    const [rsvps, photos] = await Promise.all([
      supabase(context.env, `/rest/v1/rsvps?wedding_id=eq.${wedding.id}&select=*&order=created_at.desc`),
      supabase(context.env, `/rest/v1/photo_submissions?wedding_id=eq.${wedding.id}&select=*&order=created_at.desc`)
    ]);
    return json({ wedding, role: member.role, rsvps, photos });
  } catch (error) {
    return fail(error.message, 500);
  }
}
