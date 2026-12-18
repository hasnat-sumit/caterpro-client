import { getAuthToken } from "@/lib/auth-client";

const apiBaseUrl = (process.env.NEXT_PUBLIC_AUTH_BASE_URL ?? "http://localhost:5000").replace(/\/$/, "");

export async function authenticatedApiFetch(path: string, init: RequestInit = {}) {
  const token = await getAuthToken();
  if (!token) throw new Error("Your session has expired. Please log in again.");

  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}

export async function apiErrorMessage(response: Response, fallback: string) {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" && body !== null &&
      "message" in body && typeof body.message === "string"
    ) {
      return body.message;
    }
  } catch {
    // Keep the generic message if the API did not return JSON.
  }
  return fallback;
}
