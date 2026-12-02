import { cleanText, fail, json } from "../_shared/http.js";
import { getPublishedWedding, supabase } from "../_shared/supabase.js";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_CATEGORIES = new Set(["bride", "free", "touching"]);
const MAX_BYTES = 10 * 1024 * 1024;

export async function onRequestPost({ request, env }) {
  try {
    const form = await request.formData();
    const wedding = await getPublishedWedding(env, cleanText(form.get("slug"), 80));
    if (!wedding) return fail("공개된 청첩장을 찾을 수 없습니다.", 404);
    const file = form.get("photo");
    const category = cleanText(form.get("category"), 20);
    if (!(file instanceof File) || !ALLOWED_TYPES.has(file.type) || file.size > MAX_BYTES) {
      return fail("10MB 이하 JPG, PNG, WebP 이미지만 올릴 수 있습니다.");
    }
    if (!ALLOWED_CATEGORIES.has(category)) return fail("사진 주제를 확인해 주세요.");
    const extension = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" })[file.type];
    const id = crypto.randomUUID();
    const objectKey = `pending/${wedding.id}/${id}.${extension}`;
    await env.MEDIA.put(objectKey, file.stream(), {
      httpMetadata: { contentType: file.type, cacheControl: "private, no-store" }
    });
    const row = {
      id,
      wedding_id: wedding.id,
      name: cleanText(form.get("name"), 60),
      category,
      caption: cleanText(form.get("caption"), 120),
      is_public: String(form.get("isPublic")) === "true",
      object_key: objectKey,
      mime_type: file.type,
      byte_size: file.size
    };
    if (!row.name) {
      await env.MEDIA.delete(objectKey);
      return fail("이름을 입력해 주세요.");
    }
    const inserted = await supabase(env, "/rest/v1/photo_submissions", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(row)
    });
    return json({ photo: inserted[0] }, { status: 201 });
  } catch (error) {
    return fail(error.message, 500);
  }
}
