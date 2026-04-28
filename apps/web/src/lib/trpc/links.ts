import { httpBatchLink } from "@trpc/client";

const SESSION_TOKEN_KEY = "rz_session_token";

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(SESSION_TOKEN_KEY);
}

export function storeToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_TOKEN_KEY, token);
}

export function clearToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_TOKEN_KEY);
}

export function getApiUrl(): string {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) throw new Error("NEXT_PUBLIC_API_URL not configured");
  return url;
}

export function createLinks() {
  return [
    httpBatchLink({
      url: `${getApiUrl()}/trpc`,
      fetch(url, options) {
        return fetch(url, { ...options, credentials: "include" });
      },
      headers() {
        const token = getStoredToken();
        return token ? { authorization: `Bearer ${token}` } : {};
      },
    }),
  ];
}
