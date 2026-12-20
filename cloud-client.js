(function initializeWeddingQuestCloud() {
  const runtime = window.WQ_RUNTIME || {};
  const base = String(runtime.apiBase || "/api").replace(/\/$/, "");
  const publishableKey = String(runtime.supabasePublishableKey || "");
  const sessionKey = "wq_cloud_session";
  let enabled = false;
  let refreshPromise = null;

  function readSession() {
    try {
      const persistentSession = localStorage.getItem(sessionKey);
      if (persistentSession) return JSON.parse(persistentSession);

      const legacySession = sessionStorage.getItem(sessionKey);
      if (!legacySession) return null;
      localStorage.setItem(sessionKey, legacySession);
      sessionStorage.removeItem(sessionKey);
      return JSON.parse(legacySession);
    } catch (_error) {
      return null;
    }
  }

  function writeSession(payload) {
    const current = readSession() || {};
    const session = {
      accessToken: payload.access_token,
      refreshToken: payload.refresh_token || current.refreshToken,
      expiresAt: Date.now() + Math.max(60, Number(payload.expires_in) || 3600) * 1000
    };
    localStorage.setItem(sessionKey, JSON.stringify(session));
    return session;
  }

  function clearSession(notify = false) {
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    if (notify) window.dispatchEvent(new CustomEvent("wq:session-expired"));
  }

  async function refreshSession() {
    const session = readSession();
    if (!session?.refreshToken) return false;
    if (refreshPromise) return refreshPromise;
    refreshPromise = (async () => {
      try {
        const response = await fetch(`${base}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: session.refreshToken })
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload.access_token) throw new Error("세션 갱신 실패");
        writeSession(payload);
        return true;
      } catch (_error) {
        clearSession(true);
        return false;
      } finally {
        refreshPromise = null;
      }
    })();
    return refreshPromise;
  }

  async function validAccessToken() {
    const session = readSession();
    if (!session?.accessToken) return null;
    if (session.expiresAt - Date.now() < 60_000) {
      const refreshed = await refreshSession();
      if (!refreshed) return null;
    }
    return readSession()?.accessToken || null;
  }

  async function request(path, options = {}) {
    const { auth = true, retry = true, ...fetchOptions } = options;
    const headers = new Headers(fetchOptions.headers || {});
    if (publishableKey) headers.set("apikey", publishableKey);
    if (auth) {
      const token = await validAccessToken();
      if (token) headers.set("Authorization", `Bearer ${token}`);
    }
    let response;
    try {
      response = await fetch(`${base}${path}`, { ...fetchOptions, headers });
    } catch (_error) {
      window.dispatchEvent(new CustomEvent("wq:service-unavailable"));
      throw new Error("현재 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    }
    if (response.status === 401 && auth && retry && await refreshSession()) {
      return request(path, { ...options, retry: false });
    }
    const payload = await response.json().catch(() => ({}));
    if (response.status >= 500) window.dispatchEvent(new CustomEvent("wq:service-unavailable"));
    if (!response.ok) {
      const error = new Error(payload.error || "요청을 처리하지 못했습니다.");
      error.status = response.status;
      if (response.status === 401) clearSession(true);
      throw error;
    }
    return payload;
  }

  async function requestBlob(path, retry = true) {
    const headers = new Headers();
    if (publishableKey) headers.set("apikey", publishableKey);
    const token = await validAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    let response;
    try {
      response = await fetch(`${base}${path}`, { headers });
    } catch (_error) {
      window.dispatchEvent(new CustomEvent("wq:service-unavailable"));
      throw new Error("현재 서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    }
    if (response.status === 401 && retry && await refreshSession()) return requestBlob(path, false);
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      if (response.status >= 500) window.dispatchEvent(new CustomEvent("wq:service-unavailable"));
      if (response.status === 401) clearSession(true);
      throw new Error(payload.error || "파일을 불러오지 못했습니다.");
    }
    return response.blob();
  }

  async function connect() {
    if (runtime.apiMode === "local") return false;
    try {
      const health = await request("/health", { auth: false, signal: AbortSignal.timeout(3500) });
      enabled = health.status === "ok" && health.configured === true;
    } catch (_error) {
      enabled = false;
    }
    return enabled;
  }

  window.WeddingQuestCloud = {
    connect,
    isEnabled: () => enabled,
    isRequired: () => runtime.apiMode === "cloud",
    hasSession: () => Boolean(readSession()?.refreshToken || readSession()?.accessToken),
    async getWedding(slug = runtime.weddingSlug) {
      return request(`/weddings/${encodeURIComponent(slug)}`, { auth: false });
    },
    async submitRsvp(slug, values) {
      return request("/rsvps", {
        auth: false,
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
      return request("/photos", { auth: false, method: "POST", body });
    },
    async login(email, password) {
      const result = await request("/auth/login", {
        auth: false,
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      writeSession(result);
      return result;
    },
    logout() {
      clearSession();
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
