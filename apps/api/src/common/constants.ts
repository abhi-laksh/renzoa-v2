export const APP_NAME = "renzoa-api";
export const APP_VERSION = "0.1.0";

export const ENV_KEYS = {
  betterAuthSecret: "BETTER_AUTH_SECRET",
  betterAuthUrl: "BETTER_AUTH_URL",
  googleClientId: "GOOGLE_CLIENT_ID",
  googleClientSecret: "GOOGLE_CLIENT_SECRET",
  webOrigin: "WEB_ORIGIN",
  otpLength: "OTP_LENGTH",
  otpTtlSeconds: "OTP_TTL_SECONDS",
  otpResendCooldownSeconds: "OTP_RESEND_COOLDOWN_SECONDS",
  otpMaxAttempts: "OTP_MAX_ATTEMPTS",
  otpSessionTtlSeconds: "OTP_SESSION_TTL_SECONDS",
  otpEmailFrom: "OTP_EMAIL_FROM",
  otpEmailProviderUrl: "OTP_EMAIL_PROVIDER_URL",
  otpEmailProviderKey: "OTP_EMAIL_PROVIDER_KEY",
} as const;

export const ERROR_CODES = {
  forbidden: "FORBIDDEN",
  internalError: "INTERNAL_ERROR",
  notFound: "NOT_FOUND",
  rateLimited: "RATE_LIMITED",
  unauthorized: "UNAUTHORIZED",
  otpInvalid: "OTP_INVALID",
  otpExpired: "OTP_EXPIRED",
  otpCooldown: "OTP_COOLDOWN",
  otpTooManyAttempts: "OTP_TOO_MANY_ATTEMPTS",
  invalidFileType: "INVALID_FILE_TYPE",
  fileTooLarge: "FILE_TOO_LARGE",
  resumeParseFailed: "RESUME_PARSE_FAILED",
  badRequest: "BAD_REQUEST",
} as const;

export const RESUME_PATHS = {
  basePath: "/resumes",
  upload: "/upload",
  list: "/",
  detail: "/:id",
  delete: "/:id",
  download: "/:id/download",
} as const;

export const RESUME_LIMITS = {
  maxFileSizeBytes: 5 * 1024 * 1024,
  uploadRateWindowMs: 60_000,
  uploadRateLimit: 10,
  llmMaxInputChars: 32_000,
} as const;

export const AUTH_PATHS = {
  basePath: "/auth",
  me: "/me",
  session: "/session",
  otpRequest: "/otp/request",
  otpVerify: "/otp/verify",
} as const;

export const CLOUDFLARE_RESOURCE_COMMANDS = {
  d1: "wrangler d1 create renzoa-db",
  kv: "wrangler kv namespace create CACHE",
  r2: "wrangler r2 bucket create renzoa-files",
  queue: "wrangler queues create renzoa-queue",
  secret: "wrangler secret put <KEY>",
} as const;
