export function json(data, init = {}) {
  const headers = new Headers(init.headers || {});
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(data), { ...init, headers });
}

export function fail(message, status = 400) {
  if (status >= 500) {
    console.error("Wedding Quest API error", message);
    return json({ error: "서버에서 요청을 처리하지 못했습니다." }, { status });
  }
  return json({ error: message }, { status });
}

export function cleanText(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

export function bearerToken(request) {
  const value = request.headers.get("Authorization") || "";
  return value.startsWith("Bearer ") ? value.slice(7) : "";
}

export function categoryName(category) {
  return ({ bride: "신부 레전드 컷", free: "자유사진", touching: "오늘의 감동" })[category] || "자유사진";
}
