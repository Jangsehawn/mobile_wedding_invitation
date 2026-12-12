import { supabase } from "./supabase.js";

export function validSubmission(values) {
  const loadedAt = Number(values.loadedAt);
  const elapsed = Date.now() - loadedAt;
  return !String(values.website || "").trim()
    && Number.isFinite(loadedAt)
    && elapsed >= 1500
    && elapsed <= 24 * 60 * 60 * 1000;
}

export async function enforceRateLimit(context, weddingId, action, maximum, windowSeconds) {
  const address = context.request.headers.get("CF-Connecting-IP") || "unknown";
  const agent = context.request.headers.get("User-Agent") || "unknown";
  const salt = context.env.RATE_LIMIT_SALT || weddingId || "wedding-quest";
  const source = new TextEncoder().encode(`${salt}:${address}:${agent.slice(0, 120)}`);
  const digest = await crypto.subtle.digest("SHA-256", source);
  const fingerprint = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  const since = new Date(Date.now() - windowSeconds * 1000).toISOString();
  const weddingFilter = weddingId ? `eq.${weddingId}` : "is.null";
  const rows = await supabase(
    context.env,
    `/rest/v1/request_events?wedding_id=${weddingFilter}&fingerprint=eq.${fingerprint}&action=eq.${action}&created_at=gte.${encodeURIComponent(since)}&select=id&limit=${maximum}`
  );
  if (rows.length >= maximum) return false;
  await supabase(context.env, "/rest/v1/request_events", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ wedding_id: weddingId || null, fingerprint, action })
  });
  return true;
}

export async function detectFileType(file) {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const matches = (signature, offset = 0) => signature.every((value, index) => bytes[index + offset] === value);
  if (matches([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (matches([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (matches([0x52, 0x49, 0x46, 0x46]) && matches([0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  if (matches([0x49, 0x44, 0x33]) || (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)) return "audio/mpeg";
  return null;
}

export async function recordAudit(env, member, weddingId, action, targetType, targetId = null, detail = {}) {
  try {
    await supabase(env, "/rest/v1/admin_audit_logs", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        wedding_id: weddingId,
        actor_user_id: member.user.id,
        action,
        target_type: targetType,
        target_id: targetId,
        detail
      })
    });
  } catch (error) {
    console.error("Failed to write admin audit log", error);
  }
}
