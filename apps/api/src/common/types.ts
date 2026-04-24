export interface AppEnv {
  Bindings: {
    DB: D1Database;
    CACHE: KVNamespace;
    FILES: R2Bucket;
    TASK_QUEUE: Queue;
    BETTER_AUTH_SECRET: string;
    BETTER_AUTH_URL: string;
    GOOGLE_CLIENT_ID: string;
    GOOGLE_CLIENT_SECRET: string;
    WEB_ORIGIN: string;
    OTP_LENGTH?: string;
    OTP_TTL_SECONDS?: string;
    OTP_RESEND_COOLDOWN_SECONDS?: string;
    OTP_MAX_ATTEMPTS?: string;
    OTP_SESSION_TTL_SECONDS?: string;
    OTP_EMAIL_FROM: string;
    OTP_EMAIL_PROVIDER_URL: string;
    OTP_EMAIL_PROVIDER_KEY: string;
    ANTHROPIC_API_KEY: string;
  };
}

export interface ApiError {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiMeta {
  requestId?: string;
  timestamp: string;
}

export interface SuccessResponse<T> {
  success: true;
  data: T;
  error: null;
  meta: ApiMeta;
}

export interface FailureResponse {
  success: false;
  data: null;
  error: ApiError;
  meta: ApiMeta;
}

export type ApiResponse<T> = SuccessResponse<T> | FailureResponse;
