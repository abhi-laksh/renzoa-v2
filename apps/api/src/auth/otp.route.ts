import { Hono } from "hono";
import { APIError } from "better-auth/api";
import { ERROR_CODES } from "../common/constants";
import type { AppEnv } from "../common/types";
import { ok } from "../common/utils";
import { parseOtpRequest, parseOtpVerify } from "./otp.validator";
import type { OtpService } from "./otp.types";

export interface OtpRouteDependencies {
  service: OtpService;
}

export function createOtpRouter(
  resolveDependencies: (env: AppEnv["Bindings"]) => OtpRouteDependencies,
) {
  const router = new Hono<AppEnv>();

  router.post("/request", async (c) => {
    const { service } = resolveDependencies(c.env);

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.internalError,
        message: "Request body must be valid JSON.",
      });
    }

    const parsed = parseOtpRequest(body);
    await service.requestOtp({ email: parsed.email });

    return c.json(ok({ sent: true }));
  });

  router.post("/verify", async (c) => {
    const { service } = resolveDependencies(c.env);

    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      throw new APIError("BAD_REQUEST", {
        code: ERROR_CODES.internalError,
        message: "Request body must be valid JSON.",
      });
    }

    const parsed = parseOtpVerify(body);
    const result = await service.verifyOtp({
      email: parsed.email,
      code: parsed.code,
      ipAddress:
        c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for") ?? null,
      userAgent: c.req.header("user-agent") ?? null,
    });

    c.header("Set-Cookie", result.cookie, { append: true });
    return c.json(ok(result.envelope));
  });

  return router;
}
