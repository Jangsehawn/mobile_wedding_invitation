(function initializeWeddingQuestCloud() {
  const runtime = window.WQ_RUNTIME || {};
  const base = String(runtime.apiBase || "/api").replace(/\/$/, "");
  const tokenKey = "wq_cloud_access_token";
  let enabled = false;

  async function request(path, options = {}) {
    const headers = new Headers(options.headers || {});
    const token = sessionStorage.getItem(tokenKey);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const response = await fetch(`${base}${path}`, { ...options, headers });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "요청을 처리하지 못했습니다.");
    return payload;
  }

  async function requestBlob(path) {
    const headers = new Headers();
    const token = sessionStorage.getItem(tokenKey);
    if (token) headers.set("Authorization", `Bearer ${token}`);
    const response = await fetch(`${base}${path}`, { headers });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error || "파일을 불러오지 못했습니다.");
    }
    return response.blob();
  }

  async function connect() {
    if (runtime.apiMode === "local") return false;
    try {
      const health = await request("/health", { signal: AbortSignal.timeout(1800) });
      enabled = health.status === "ok" && health.configured === true;
    } catch (_error) {
      enabled = false;
    }
    return enabled;
  }

  window.WeddingQuestCloud = {
    connect,
    isEnabled: () => enabled,
    hasSession: () => Boolean(sessionStorage.getItem(tokenKey)),
    async getWedding(slug = runtime.weddingSlug) {
      return request(`/weddings/${encodeURIComponent(slug)}`);
    },
    async submitRsvp(slug, values) {
      return request("/rsvps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, ...values })
      });
    },
    async submitPhoto(slug, values, file) {
      const body = new FormData();
      body.set("slug", slug);
      Object.entries(values).forEach(([key, value]) => body.set(key, String(value)));
      body.set("photo", file, file.name || "guest-photo.jpg");
      return request("/photos", { method: "POST", body });
    },
    async login(email, password) {
      const result = await request("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      sessionStorage.setItem(tokenKey, result.access_token);
      return result;
    },
    logout() {
      sessionStorage.removeItem(tokenKey);
    },
    async getDashboard(slug = runtime.weddingSlug) {
      return request(`/admin/dashboard?slug=${encodeURIComponent(slug)}`);
    },
    async approvePhoto(id) {
      return request(`/admin/photos/${encodeURIComponent(id)}`, { method: "PATCH" });
    },
    async deletePhoto(id) {
      return request(`/admin/photos/${encodeURIComponent(id)}`, { method: "DELETE" });
    },
    async getAdminPhotoUrl(id) {
      const blob = await requestBlob(`/admin/photos/${encodeURIComponent(id)}/file`);
      return URL.createObjectURL(blob);
    },
    async uploadMedia(slug, type, file, sortOrder = 0) {
      const body = new FormData();
      body.set("slug", slug);
      body.set("type", type);
      body.set("sortOrder", String(sortOrder));
      body.set("file", file, file.name);
      return request("/admin/media", { method: "POST", body });
    },
    async resetMedia(slug, type) {
      return request(`/admin/media?slug=${encodeURIComponent(slug)}&type=${encodeURIComponent(type)}`, {
        method: "DELETE"
      });
    }
  };
})();
