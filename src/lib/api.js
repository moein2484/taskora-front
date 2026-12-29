// The only place that talks to the server. The base path is the same for the
// Mock API and the real backend; next.config.mjs decides which one answers.
const BASE = "/api";

export class ApiError extends Error {
  constructor(status, body) {
    const fields = Object.fromEntries((body?.errors ?? []).map(({ field, message }) => [field, message]));
    super(Object.values(fields)[0] ?? body?.message ?? "ارتباط با سرور برقرار نشد");
    this.status = status;
    this.fields = fields;
  }
}

const send = async (method, path, { query, body } = {}) => {
  const search = new URLSearchParams(
    Object.entries(query ?? {}).filter(([, value]) => value !== undefined && value !== null && value !== "")
  ).toString();
  let response;
  try {
    response = await fetch(`${BASE}${path}${search ? `?${search}` : ""}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data);
  return data;
};

// Several requests can fail at once when the access token expires; refresh only once.
let refreshing = null;
const refresh = () => {
  refreshing ??= send("POST", "/auth/refresh").finally(() => (refreshing = null));
  return refreshing;
};

const request = async (method, path, options) => {
  try {
    return await send(method, path, options);
  } catch (error) {
    const isAuthCall = /^\/auth\/(login|register|refresh|logout)$/.test(path);
    if (error.status !== 401 || isAuthCall) throw error;
    try {
      await refresh();
    } catch {
      throw error;
    }
    return send(method, path, options);
  }
};

export const api = {
  get: (path, query) => request("GET", path, { query }),
  post: (path, body) => request("POST", path, { body }),
  patch: (path, body) => request("PATCH", path, { body }),
  delete: (path) => request("DELETE", path),
};
