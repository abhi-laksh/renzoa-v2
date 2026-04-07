import type { Context, MiddlewareHandler } from "hono";
import { ERROR_CODES } from "./constants";
import { fail } from "./utils";

interface RateLimitOptions {
  windowMs: number;
  limit: number;
  skip?: (c: Context) => boolean;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

function getRequestId(c: Context) {
  return c.req.header("cf-ray") ?? c.req.header("x-request-id");
}

export const requestLogger: MiddlewareHandler = async (c, next) => {
  const startedAt = Date.now();
  await next();

  const durationMs = Date.now() - startedAt;
  console.info(
    JSON.stringify({
      method: c.req.method,
      path: c.req.path,
      status: c.res.status,
      durationMs,
    }),
  );
};

export const globalErrorHandler = (error: unknown, c: Context) => {
  const requestId = getRequestId(c);
  const isError = error instanceof Error;

  console.error(
    JSON.stringify({
      requestId,
      path: c.req.path,
      message: isError ? error.message : "Unhandled error",
    }),
  );

  return c.json(
    fail(
      ERROR_CODES.internalError,
      isError ? error.message : "An unexpected error occurred.",
      undefined,
      requestId,
    ),
    500,
  );
};

export function createRateLimiter({
  windowMs,
  limit,
  skip,
}: RateLimitOptions): MiddlewareHandler {
  return async (c, next) => {
    if (skip?.(c)) {
      await next();
      return;
    }

    const now = Date.now();
    const key =
      c.req.header("cf-connecting-ip") ??
      c.req.header("x-forwarded-for") ??
      "anonymous";

    const current = rateLimitStore.get(key);
    const entry =
      current && current.resetAt > now
        ? current
        : {
            count: 0,
            resetAt: now + windowMs,
          };

    entry.count += 1;
    rateLimitStore.set(key, entry);

    c.header("RateLimit-Policy", `${limit};w=${Math.ceil(windowMs / 1000)}`);
    c.header("RateLimit-Limit", limit.toString());
    c.header("RateLimit-Remaining", Math.max(limit - entry.count, 0).toString());
    c.header("RateLimit-Reset", Math.max(Math.ceil((entry.resetAt - now) / 1000), 0).toString());

    if (entry.count > limit) {
      const requestId = getRequestId(c);
      c.header("Retry-After", Math.max(Math.ceil((entry.resetAt - now) / 1000), 0).toString());
      return c.json(
        fail(ERROR_CODES.rateLimited, "Too many requests.", undefined, requestId),
        429,
      );
    }

    await next();
  };
}
