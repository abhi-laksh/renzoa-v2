import type { MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";
import { verifySession, SESSION_COOKIE_NAME } from "../features/auth/service";
import type { Env } from "../trpc/context";

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  const env = c.env as unknown as Env;
  const auth = c.req.header("authorization");
  const bearer = auth?.startsWith("Bearer ") ? auth.slice(7) : null;
  const cookie = getCookie(c, SESSION_COOKIE_NAME);
  const token = bearer ?? cookie;

  if (token) {
    try {
      const payload = await verifySession(token, env.JWT_SECRET);
      c.set("userId" as never, payload.sub);
    } catch {
      // unauthenticated; downstream may reject
    }
  }
  await next();
};
