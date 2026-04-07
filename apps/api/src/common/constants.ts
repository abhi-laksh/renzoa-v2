export const APP_NAME = "renzoa-api";
export const APP_VERSION = "0.1.0";

export const ENV_KEYS = {
  betterAuthSecret: "BETTER_AUTH_SECRET",
  betterAuthUrl: "BETTER_AUTH_URL",
  googleClientId: "GOOGLE_CLIENT_ID",
  googleClientSecret: "GOOGLE_CLIENT_SECRET",
  webOrigin: "WEB_ORIGIN",
} as const;

export const ERROR_CODES = {
  forbidden: "FORBIDDEN",
  internalError: "INTERNAL_ERROR",
  notFound: "NOT_FOUND",
  rateLimited: "RATE_LIMITED",
  unauthorized: "UNAUTHORIZED",
} as const;

export const AUTH_PATHS = {
  basePath: "/auth",
  me: "/me",
  session: "/session",
} as const;

export const CLOUDFLARE_RESOURCE_COMMANDS = {
  d1: "wrangler d1 create renzoa-db",
  kv: "wrangler kv namespace create CACHE",
  r2: "wrangler r2 bucket create renzoa-files",
  queue: "wrangler queues create renzoa-queue",
  secret: "wrangler secret put <KEY>",
} as const;
