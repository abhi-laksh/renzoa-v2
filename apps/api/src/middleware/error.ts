import type { MiddlewareHandler } from "hono";

export const errorMiddleware: MiddlewareHandler = async (c, next) => {
  try {
    await next();
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return c.json({ ok: false, error: { message } }, 500);
  }
};
