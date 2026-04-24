import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { APIError } from "better-auth/api";
import { ERROR_CODES } from "../common/constants";
import { errorResponse, jsonContent } from "../common/openapi";
import type { AppEnv } from "../common/types";
import { fail, ok } from "../common/utils";
import { createDb } from "../db/index";
import { createBetterAuth } from "../lib/better-auth";
import { readOtpConfig } from "../lib/otp/config";
import { resolveOtpSender } from "../lib/otp/sender";
import { createAuthRepository } from "./auth.repository";
import { authSessionEnvelopeSchema } from "./auth.schema";
import { createAuthService } from "./auth.service";
import type { AuthRouteDependencies } from "./auth.types";
import { createOtpRepository } from "./otp.repository";
import { createOtpRouter } from "./otp.route";
import { createOtpService } from "./otp.service";

function getDependencies(env: AppEnv["Bindings"]): AuthRouteDependencies {
  const db = createDb(env);
  const auth = createBetterAuth(env);
  const repository = createAuthRepository(db);
  const service = createAuthService(auth, repository);
  const otpRepository = createOtpRepository(db, env.CACHE);
  const otpService = createOtpService({
    config: readOtpConfig(env),
    repository: otpRepository,
    sender: resolveOtpSender(env),
  });

  return {
    auth,
    db,
    repository,
    service,
    otpService,
  };
}

const sessionRoute = createRoute({
  method: "get",
  path: "/session",
  tags: ["Auth"],
  summary: "Get current session if present",
  responses: {
    200: jsonContent(
      authSessionEnvelopeSchema.nullable().openapi("SessionResponse"),
      "Returns the current session or null",
    ),
  },
});

const meRoute = createRoute({
  method: "get",
  path: "/me",
  tags: ["Auth"],
  summary: "Get current authenticated user",
  responses: {
    200: jsonContent(authSessionEnvelopeSchema, "Authenticated session"),
    401: errorResponse,
  },
});

export function createAuthRouter(
  resolveDependencies: (env: AppEnv["Bindings"]) => AuthRouteDependencies = getDependencies,
) {
  const authRouter = new OpenAPIHono<AppEnv>();

  authRouter.openapi(sessionRoute, async (c) => {
    const { service } = resolveDependencies(c.env);
    const session = await service.getCurrentSession(c.req.raw.headers);
    return c.json(ok(session), 200);
  });

  authRouter.openapi(meRoute, async (c) => {
    const { service } = resolveDependencies(c.env);
    const session = await service.requireCurrentSession(c.req.raw.headers);
    return c.json(ok(session), 200);
  });

  authRouter.route(
    "/otp",
    createOtpRouter((env) => ({ service: resolveDependencies(env).otpService })),
  );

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
              : error.status === "TOO_MANY_REQUESTS"
                ? 429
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
