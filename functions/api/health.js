import { json } from "../_shared/http.js";

export function onRequestGet({ env }) {
  const configured = Boolean(
    env.SUPABASE_URL
    && env.SUPABASE_PUBLISHABLE_KEY
    && env.SUPABASE_SECRET_KEY
    && env.RATE_LIMIT_SALT
    && env.MEDIA
  );
  return json({ status: "ok", configured });
}
