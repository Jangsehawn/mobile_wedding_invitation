import { fail } from "../_shared/http.js";
import { getPublishedWedding } from "../_shared/supabase.js";

export async function onRequestGet({ request, env, params }) {
  try {
    const wedding = await getPublishedWedding(env, params.slug);
    if (!wedding) return fail("공개된 청첩장을 찾을 수 없습니다.", 404);
    const config = wedding.config || {};
    const couple = config.couple || {};
    const weddingInfo = config.wedding || {};
    const venue = config.venue || {};
    const pageUrl = new URL(`/i/${wedding.slug}`, request.url).href;
    const imageUrl = new URL(config.media?.ogImage || "/assets/wedding-hero.jpg", request.url).href;
    const title = `${couple.groomDisplayName || "세환"} ♥ ${couple.brideDisplayName || "자영"}, 결혼합니다`;
    const description = `${weddingInfo.dateLabel || "2027년 3월 6일 토요일"} ${weddingInfo.timeLabel || "오후 1시"} · ${venue.name || "더에스비"}`;
    const assetResponse = await env.ASSETS.fetch(new URL("/index.html", request.url));
    let html = await assetResponse.text();
    html = html
      .replaceAll("__WQ_PAGE_URL__", pageUrl)
      .replaceAll("__WQ_OG_IMAGE__", imageUrl)
      .replaceAll("세환 ♥ 자영, 결혼합니다", title)
      .replaceAll("2027년 3월 6일 토요일 오후 1시 · 더에스비", description);
    const headers = new Headers(assetResponse.headers);
    headers.set("Content-Type", "text/html; charset=utf-8");
    headers.set("Cache-Control", "public, max-age=300");
    return new Response(html, { status: 200, headers });
  } catch (error) {
    return fail(error.message, 500);
  }
}
