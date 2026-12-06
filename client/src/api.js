/*
 * api.js: the ONE place in the client that calls fetch().
 *
 *   const courses = await apiRequest("GET", "/courses?archived=false");
 *   const task = await apiRequest("POST", "/tasks", { title: "...", ... });
 *
 * It builds the URL, sends the token in the Authorization header, checks
 * response.ok (fetch does NOT reject on 404 or 500) and returns the JSON, or
 * throws an ApiError that carries the status and the 400 field errors.
 */

// An Error that also carries what the API told us.
export class ApiError extends Error {
  constructor(message, status, errors = []) {
    super(message);
    this.status = status; // 0 when the server could not be reached
    this.errors = errors; // [{ field, message }] from a 400 response
  }
}

// The token lives here while the page is open; AuthContext sets it (and keeps
// a copy in localStorage so a refresh does not log the person out).
let token = null;
let onUnauthorized = null;

export function setToken(newToken) {
  token = newToken;
}

// Called when a request WITH a token comes back 401 (expired or invalid token).
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

export async function apiRequest(method, path, body) {
  const headers = {};
  const options = { method, headers };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new ApiError("Could not reach the server. Is it running?", 0);
  }

  // Our API always answers JSON (or nothing, for 204).
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new ApiError("Unexpected answer from the server.", response.status);
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token && onUnauthorized) {
      onUnauthorized();
    }
    const message =
      response.status === 400
        ? "Please fix the highlighted fields."
        : data?.error ?? `Request failed (${response.status}).`;
    throw new ApiError(message, response.status, data?.errors ?? []);
  }

  return data;
}
