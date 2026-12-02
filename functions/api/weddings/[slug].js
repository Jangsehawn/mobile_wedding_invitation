import { fail, json } from "../../_shared/http.js";
import { getPublishedWedding, supabase } from "../../_shared/supabase.js";

export async function onRequestGet({ env, params }) {
  try {
    const wedding = await getPublishedWedding(env, params.slug);
    if (!wedding) return fail("공개된 청첩장을 찾을 수 없습니다.", 404);
    const media = await supabase(
      env,
      `/rest/v1/media_assets?wedding_id=eq.${wedding.id}&status=eq.approved&select=id,media_type,public_url,sort_order,mime_type&order=sort_order.asc`
    );
    const photos = await supabase(
      env,
      `/rest/v1/photo_submissions?wedding_id=eq.${wedding.id}&status=eq.approved&is_public=eq.true&select=id,name,category,caption,public_url,created_at&order=created_at.desc&limit=100`
    );
    return json({ wedding, media, photos });
  } catch (error) {
    return fail(error.message, 500);
  }
}
