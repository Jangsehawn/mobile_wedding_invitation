import { cleanText, fail, json } from "../_shared/http.js";
import { getPublishedWedding, supabase } from "../_shared/supabase.js";
import { detectFileType, enforceRateLimit, validSubmission } from "../_shared/security.js";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_CATEGORIES = new Set(["bride", "free", "touching"]);
const MAX_BYTES = 10 * 1024 * 1024;

export async function onRequestPost(context) {
  try {
    const { request, env } = context;
    const form = await request.formData();
    const wedding = await getPublishedWedding(env, cleanText(form.get("slug"), 80));
    if (!wedding) return fail("공개된 청첩장을 찾을 수 없습니다.", 404);
    const file = form.get("photo");
    const category = cleanText(form.get("category"), 20);
    const name = cleanText(form.get("name"), 60);
    const values = Object.fromEntries(form.entries());
    if (!validSubmission(values)) return fail("요청을 다시 확인해 주세요.");
    if (String(form.get("privacyConsent")) !== "true") return fail("사진 저장 동의가 필요합니다.");
    const isPublic = String(form.get("isPublic")) === "true";
    if (isPublic && String(form.get("publicationConsent")) !== "true") {
      return fail("사진 공개 동의가 필요합니다.");
    }
    if (!(file instanceof File) || file.size > MAX_BYTES) {
      return fail("10MB 이하 JPG, PNG, WebP 이미지만 올릴 수 있습니다.");
    }
    const detectedType = await detectFileType(file);
    if (!ALLOWED_TYPES.has(detectedType)) return fail("이미지 파일 형식을 확인해 주세요.");
    if (!ALLOWED_CATEGORIES.has(category)) return fail("사진 주제를 확인해 주세요.");
    if (!name) return fail("이름을 입력해 주세요.");
    if (!await enforceRateLimit(context, wedding.id, "photo", 20, 3600)) {
      return fail("사진 등록 요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.", 429);
    }
    const extension = ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" })[detectedType];
    const id = crypto.randomUUID();
    const objectKey = `pending/${wedding.id}/${id}.${extension}`;
    await env.MEDIA.put(objectKey, file.stream(), {
      httpMetadata: { contentType: detectedType, cacheControl: "private, no-store" }
    });
    const row = {
      id,
      wedding_id: wedding.id,
      name,
      category,
      caption: cleanText(form.get("caption"), 120),
      is_public: isPublic,
      object_key: objectKey,
      mime_type: detectedType,
      byte_size: file.size,
      privacy_consent_at: new Date().toISOString(),
      publication_consent_at: isPublic ? new Date().toISOString() : null
    };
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
