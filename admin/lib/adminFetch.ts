let csrfToken = "";

export function setAdminCsrfToken(value: unknown) {
  csrfToken = typeof value === "string" ? value : "";
}

type FetchInput = RequestInfo | URL;

export function createAdminFetch(apiBaseUrl: string, fetchImpl: typeof fetch) {
  const apiBase = new URL(apiBaseUrl, window.location.href);
  const basePath = apiBase.pathname.replace(/\/$/, "");
  let refreshInFlight: Promise<boolean> | null = null;

  return async (input: FetchInput, init?: RequestInit): Promise<Response> => {
    let target: URL;
    try {
      const inputUrl = input instanceof Request ? input.url : String(input);
      target = new URL(inputUrl, window.location.href);
    } catch {
      return fetchImpl(input, init);
    }

    if (target.origin !== apiBase.origin || !target.pathname.startsWith(`${basePath}/`)) {
      return fetchImpl(input, init);
    }

    const requestTemplate = input instanceof Request ? input.clone() : null;
    const method = (init?.method || requestTemplate?.method || "GET").toUpperCase();
    const mutating = ["POST", "PUT", "PATCH", "DELETE"].includes(method);
    const send = () => {
      const headers = new Headers(requestTemplate?.headers);
      new Headers(init?.headers).forEach((value, key) => headers.set(key, value));
      let activeCsrf = csrfToken;
      if (!activeCsrf && typeof document !== "undefined") {
        const cookie = document.cookie.split("; ").find((part) => part.startsWith("__Host-adminCsrf=") || part.startsWith("adminCsrf="));
        if (cookie) activeCsrf = decodeURIComponent(cookie.split("=").slice(1).join("="));
      }
      if (mutating && activeCsrf) headers.set("X-CSRF-Token", activeCsrf);
      const options: RequestInit = { ...init, method, headers, credentials: "include" };
      const request = requestTemplate ? new Request(requestTemplate.clone(), options) : input;
      return requestTemplate ? fetchImpl(request) : fetchImpl(request, options);
    };

    const response = await send();
    if (
      (response.status !== 401 && response.status !== 403) ||
      target.pathname.endsWith("/auth/admin-login") ||
      target.pathname.endsWith("/auth/admin-csrf") ||
      target.pathname.endsWith("/auth/admin-refresh-token")
    ) return response;

    if (!refreshInFlight) {
      refreshInFlight = (async () => {
        try {
          if (!csrfToken) {
            const csrfResponse = await fetchImpl(`${apiBase.href.replace(/\/$/, "")}/auth/admin-csrf`, { credentials: "include" });
            if (!csrfResponse.ok) return false;
            const csrfData = await csrfResponse.json();
            setAdminCsrfToken(csrfData.csrfToken);
          }
          const refreshResponse = await fetchImpl(`${apiBase.href.replace(/\/$/, "")}/auth/admin-refresh-token`, {
            method: "POST",
            credentials: "include",
            headers: { "X-CSRF-Token": csrfToken },
          });
          if (!refreshResponse.ok) return false;
          const refreshData = await refreshResponse.json();
          setAdminCsrfToken(refreshData.csrfToken || csrfToken);
          return true;
        } catch {
          return false;
        } finally {
          refreshInFlight = null;
        }
      })();
    }

    if (!(await refreshInFlight)) return response;
    return send();
  };
}
