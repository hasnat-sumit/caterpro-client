import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_AUTH_BASE_URL ?? "http://localhost:5000",
  plugins: [jwtClient()],
});

export const googleAuthEnabled =
  process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";

export async function getAuthToken(): Promise<string | null> {
  const { data, error } = await authClient.token();
  if (error) throw error;
  return data?.token ?? null;
}
