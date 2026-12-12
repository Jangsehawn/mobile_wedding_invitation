export function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const slug = env.WEDDING_SLUG || "sehwan-jayoung";
  return Response.redirect(`${url.origin}/i/${encodeURIComponent(slug)}`, 302);
}
