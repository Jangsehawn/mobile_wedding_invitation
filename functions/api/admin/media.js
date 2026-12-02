import { cleanText, fail, json } from "../../_shared/http.js";
import { getPublishedWedding, requireMember, supabase } from "../../_shared/supabase.js";

const TYPES = {
  gallery: { mime: new Set(["image/jpeg", "image/png", "image/webp"]), max: 8 * 1024 * 1024 },
  bgm: { mime: new Set(["audio/mpeg"]), max: 12 * 1024 * 1024 }
};

async function removeMedia(env, weddingId, type) {
  const rows = await supabase(
    env,
    `/rest/v1/media_assets?wedding_id=eq.${weddingId}&media_type=eq.${type}&select=id,object_key`
  );
  await Promise.all(rows.map((row) => env.MEDIA.delete(row.object_key)));
  await supabase(env, `/rest/v1/media_assets?wedding_id=eq.${weddingId}&media_type=eq.${type}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" }
  });
}

export async function onRequestPost(context) {
  try {
    const form = await context.request.formData();
    const wedding = await getPublishedWedding(context.env, cleanText(form.get("slug"), 80));
    if (!wedding) return fail("청첩장을 찾을 수 없습니다.", 404);
    if (!await requireMember(context, wedding.id)) return fail("관리자 권한이 없습니다.", 403);
    const type = cleanText(form.get("type"), 20);
    const file = form.get("file");
    const rule = TYPES[type];
    if (!rule || !(file instanceof File) || !rule.mime.has(file.type) || file.size > rule.max) {
      return fail("업로드할 파일 형식이나 크기를 확인해 주세요.");
    }
    if (type === "bgm") await removeMedia(context.env, wedding.id, type);
    const extension = type === "bgm" ? "mp3" : ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" })[file.type];
    const id = crypto.randomUUID();
    const objectKey = `public/${wedding.id}/${type}/${id}.${extension}`;
    await context.env.MEDIA.put(objectKey, file.stream(), {
      httpMetadata: { contentType: file.type, cacheControl: "public, max-age=31536000, immutable" }
    });
    const row = {
      id,
      wedding_id: wedding.id,
      media_type: type,
      object_key: objectKey,
      public_url: `/media/${objectKey}`,
      mime_type: file.type,
      byte_size: file.size,
      sort_order: Math.max(0, Number(form.get("sortOrder")) || 0),
      status: "approved"
    };
    const inserted = await supabase(context.env, "/rest/v1/media_assets", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(row)
    });
    return json({ media: inserted[0] }, { status: 201 });
  } catch (error) {
    return fail(error.message, 500);
  }
}

export async function onRequestDelete(context) {
  try {
    const url = new URL(context.request.url);
    const wedding = await getPublishedWedding(context.env, cleanText(url.searchParams.get("slug"), 80));
    if (!wedding) return fail("청첩장을 찾을 수 없습니다.", 404);
    if (!await requireMember(context, wedding.id)) return fail("관리자 권한이 없습니다.", 403);
    const type = cleanText(url.searchParams.get("type"), 20);
    if (!TYPES[type]) return fail("미디어 종류를 확인해 주세요.");
    await removeMedia(context.env, wedding.id, type);
    return json({ deleted: true });
  } catch (error) {
    return fail(error.message, 500);
  }
}
