"use client";

import { authClient } from "./auth-client";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

let cachedToken = null;
let cachedAt = 0;
const TOKEN_CACHE_MS = 4 * 60 * 1000;

export function clearCachedToken() {
  cachedToken = null;
  cachedAt = 0;
}

export async function getAuthToken(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cachedToken && now - cachedAt < TOKEN_CACHE_MS) {
    return cachedToken;
  }

  try {
    const res = await authClient.token();
    const token = res?.data?.token || null;
    if (token) {
      cachedToken = token;
      cachedAt = now;
    } else {
      cachedToken = null;
    }
    return token;
  } catch {
    cachedToken = null;
    return null;
  }
}

export async function apiRequest(
  path,
  { method = "GET", body, auth = true, isFormData = false, headers = {} } = {}
) {
  const reqHeaders = { ...headers };

  if (!isFormData && body !== undefined) {
    reqHeaders["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = await getAuthToken();
    if (token) {
      reqHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const url = path.startsWith("http") ? path : `${API_URL}${path}`;

  let response = await fetch(url, {
    method,
    headers: reqHeaders,
    credentials: "include",
    body:
      body === undefined
        ? undefined
        : isFormData
        ? body
        : JSON.stringify(body),
  });

  // Retry once with refreshed JWT if token expired
  if (response.status === 401 && auth) {
    const freshToken = await getAuthToken(true);
    if (freshToken) {
      reqHeaders["Authorization"] = `Bearer ${freshToken}`;
      response = await fetch(url, {
        method,
        headers: reqHeaders,
        credentials: "include",
        body:
          body === undefined
            ? undefined
            : isFormData
            ? body
            : JSON.stringify(body),
      });
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : { success: response.ok, message: await response.text() };

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }

  return data;
}

export async function uploadImageFile(file, endpoint = "/api/uploads/image", folder = "listings") {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("folder", folder);

  const res = await apiRequest(endpoint, {
    method: "POST",
    body: formData,
    isFormData: true,
    auth: endpoint !== "/api/uploads/avatar",
  });
  return res.data?.url;
}
