import { Hono } from "hono";
import { APIError } from "better-auth/api";
import { createDb } from "../db/index";
import { createBetterAuth } from "../lib/better-auth";
import { ERROR_CODES } from "../common/constants";
import type { AppEnv } from "../common/types";
import { fail, ok } from "../common/utils";
import { createAuthRepository } from "./auth.repository";
import { createAuthService } from "./auth.service";
import type { AuthRouteDependencies } from "./auth.types";

function getDependencies(env: AppEnv["Bindings"]): AuthRouteDependencies {
  const db = createDb(env);
  const auth = createBetterAuth(env);
  const repository = createAuthRepository(db);
  const service = createAuthService(auth, repository);

  return {
    auth,
    db,
    repository,
    service,
  };
}

export function createAuthRouter(
  resolveDependencies: (env: AppEnv["Bindings"]) => AuthRouteDependencies = getDependencies,
) {
  const authRouter = new Hono<AppEnv>();

  authRouter.get("/session", async (c) => {
    const { service } = resolveDependencies(c.env);
    const session = await service.getCurrentSession(c.req.raw.headers);

    return c.json(ok(session));
  });

  authRouter.get("/me", async (c) => {
    const { service } = resolveDependencies(c.env);
    const session = await service.requireCurrentSession(c.req.raw.headers);

    return c.json(ok(session));
  });

  authRouter.all("/*", async (c) => {
    const { auth } = resolveDependencies(c.env);
    return auth.handler(c.req.raw);
  });

  authRouter.onError((error, c) => {
    if (error instanceof APIError) {
      const requestId = c.req.header("cf-ray") ?? c.req.header("x-request-id");
      const payload = error.body && typeof error.body === "object" ? error.body : {};
      const code =
        "code" in payload && typeof payload.code === "string"
          ? payload.code
          : error.status === "UNAUTHORIZED"
            ? ERROR_CODES.unauthorized
            : ERROR_CODES.internalError;

      const status =
        error.status === "UNAUTHORIZED"
          ? 401
          : error.status === "FORBIDDEN"
            ? 403
            : error.status === "BAD_REQUEST"
              ? 400
              : 500;

      return c.json(
        fail(
          code,
          "message" in payload && typeof payload.message === "string"
            ? payload.message
            : "Authentication request failed.",
          payload,
          requestId,
        ),
        status,
      );
    }

    throw error;
  });

  return authRouter;
}
