import { fail, json } from "../../../_shared/http.js";
import { requireMember, supabase } from "../../../_shared/supabase.js";

async function getPhoto(env, id) {
  const rows = await supabase(env, `/rest/v1/photo_submissions?id=eq.${encodeURIComponent(id)}&select=*&limit=1`);
  return rows[0] || null;
}

export async function onRequestPatch(context) {
  try {
    const photo = await getPhoto(context.env, context.params.id);
    if (!photo) return fail("사진을 찾을 수 없습니다.", 404);
    if (!await requireMember(context, photo.wedding_id)) return fail("관리자 권한이 없습니다.", 403);
    const source = await context.env.MEDIA.get(photo.object_key);
    if (!source) return fail("원본 파일을 찾을 수 없습니다.", 404);
    const extension = photo.object_key.split(".").pop();
    const publicKey = `public/${photo.wedding_id}/guest/${photo.id}.${extension}`;
    await context.env.MEDIA.put(publicKey, source.body, {
      httpMetadata: { contentType: photo.mime_type, cacheControl: "public, max-age=31536000, immutable" }
    });
    await context.env.MEDIA.delete(photo.object_key);
    const publicUrl = `/media/${publicKey}`;
    const rows = await supabase(context.env, `/rest/v1/photo_submissions?id=eq.${photo.id}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({
        status: "approved",
        object_key: publicKey,
        public_url: publicUrl,
        approved_at: new Date().toISOString()
      })
    });
    return json({ photo: rows[0] });
  } catch (error) {
    return fail(error.message, 500);
  }
}

export async function onRequestDelete(context) {
  try {
    const photo = await getPhoto(context.env, context.params.id);
    if (!photo) return fail("사진을 찾을 수 없습니다.", 404);
    if (!await requireMember(context, photo.wedding_id)) return fail("관리자 권한이 없습니다.", 403);
    await context.env.MEDIA.delete(photo.object_key);
    await supabase(context.env, `/rest/v1/photo_submissions?id=eq.${photo.id}`, {
      method: "DELETE",
      headers: { Prefer: "return=minimal" }
    });
    return json({ deleted: true });
  } catch (error) {
    return fail(error.message, 500);
  }
}
