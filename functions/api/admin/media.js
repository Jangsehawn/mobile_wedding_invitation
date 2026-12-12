import { cleanText, fail, json } from "../../_shared/http.js";
import { getPublishedWedding, requireMember, supabase } from "../../_shared/supabase.js";
import { detectFileType, recordAudit } from "../../_shared/security.js";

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
    const member = await requireMember(context, wedding.id);
    if (!member.ok) return fail(member.status === 401 ? "로그인이 필요합니다." : "관리자 권한이 없습니다.", member.status);
    const type = cleanText(form.get("type"), 20);
    const file = form.get("file");
    const rule = TYPES[type];
    if (!rule || !(file instanceof File) || file.size > rule.max) {
      return fail("업로드할 파일 형식이나 크기를 확인해 주세요.");
    }
    const detectedType = await detectFileType(file);
    if (!rule.mime.has(detectedType)) return fail("파일의 실제 형식을 확인해 주세요.");
    if (type === "bgm") await removeMedia(context.env, wedding.id, type);
    const extension = type === "bgm" ? "mp3" : ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" })[detectedType];
    const id = crypto.randomUUID();
    const objectKey = `public/${wedding.id}/${type}/${id}.${extension}`;
    await context.env.MEDIA.put(objectKey, file.stream(), {
      httpMetadata: { contentType: detectedType, cacheControl: "public, max-age=31536000, immutable" }
    });
    const row = {
      id,
      wedding_id: wedding.id,
      media_type: type,
      object_key: objectKey,
      public_url: `/media/${objectKey}`,
      mime_type: detectedType,
      byte_size: file.size,
      sort_order: Math.max(0, Number(form.get("sortOrder")) || 0),
      status: "approved"
    };
    const inserted = await supabase(context.env, "/rest/v1/media_assets", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(row)
    });
    await recordAudit(context.env, member, wedding.id, "media.upload", type, id, { byteSize: file.size });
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
    const member = await requireMember(context, wedding.id);
    if (!member.ok) return fail(member.status === 401 ? "로그인이 필요합니다." : "관리자 권한이 없습니다.", member.status);
    const type = cleanText(url.searchParams.get("type"), 20);
    if (!TYPES[type]) return fail("미디어 종류를 확인해 주세요.");
    await removeMedia(context.env, wedding.id, type);
    await recordAudit(context.env, member, wedding.id, "media.reset", type);
    return json({ deleted: true });
  } catch (error) {
    return fail(error.message, 500);
  }
}
