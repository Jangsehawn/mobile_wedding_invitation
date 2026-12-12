import { fail } from "../../../../_shared/http.js";
import { requireMember, supabase } from "../../../../_shared/supabase.js";

export async function onRequestGet(context) {
  try {
    const rows = await supabase(
      context.env,
      `/rest/v1/photo_submissions?id=eq.${encodeURIComponent(context.params.id)}&select=*&limit=1`
    );
    const photo = rows[0];
    if (!photo) return fail("사진을 찾을 수 없습니다.", 404);
    const member = await requireMember(context, photo.wedding_id);
    if (!member.ok) return fail(member.status === 401 ? "로그인이 필요합니다." : "관리자 권한이 없습니다.", member.status);
    const object = await context.env.MEDIA.get(photo.object_key);
    if (!object) return fail("파일을 찾을 수 없습니다.", 404);
    const headers = new Headers({ "Cache-Control": "private, no-store" });
    object.writeHttpMetadata(headers);
    return new Response(object.body, { headers });
  } catch (error) {
    return fail(error.message, 500);
  }
}
