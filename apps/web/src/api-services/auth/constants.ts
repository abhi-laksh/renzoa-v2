export const AUTH_QUERY_KEYS = {
  session: ["auth", "session"] as const,
} as const;

export const AUTH_ENDPOINTS = {
  session: "/auth/session",
  me: "/auth/me",
} as const;
