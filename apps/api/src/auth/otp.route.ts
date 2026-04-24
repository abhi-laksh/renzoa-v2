import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { errorResponse, jsonContent } from "../common/openapi";
import type { AppEnv } from "../common/types";
import { ok } from "../common/utils";
import { authSessionEnvelopeSchema } from "./auth.schema";
import { otpRequestSchema, otpVerifySchema } from "./otp.schema";
import type { OtpService } from "./otp.types";

export interface OtpRouteDependencies {
  service: OtpService;
}

const otpRequestResponseSchema = z
  .object({ sent: z.boolean() })
  .openapi("OtpRequestResponse");

const otpVerifyResponseSchema = authSessionEnvelopeSchema.openapi(
  "OtpVerifyResponse",
);

const requestRoute = createRoute({
  method: "post",
  path: "/request",
  tags: ["OTP"],
  summary: "Request an OTP email",
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: otpRequestSchema },
      },
    },
  },
  responses: {
    200: jsonContent(otpRequestResponseSchema, "OTP email dispatched"),
    400: errorResponse,
    429: errorResponse,
  },
});

const verifyRoute = createRoute({
  method: "post",
  path: "/verify",
  tags: ["OTP"],
  summary: "Verify OTP code and establish session",
  request: {
    body: {
      required: true,
      content: {
        "application/json": { schema: otpVerifySchema },
      },
    },
  },
  responses: {
    200: jsonContent(otpVerifyResponseSchema, "Session established"),
    400: errorResponse,
    401: errorResponse,
    429: errorResponse,
  },
});

export function createOtpRouter(
  resolveDependencies: (env: AppEnv["Bindings"]) => OtpRouteDependencies,
) {
  const router = new OpenAPIHono<AppEnv>();

  router.openapi(requestRoute, async (c) => {
    const { service } = resolveDependencies(c.env);
    const { email } = c.req.valid("json");
    await service.requestOtp({ email });
    return c.json(ok({ sent: true }), 200);
  });

  router.openapi(verifyRoute, async (c) => {
    const { service } = resolveDependencies(c.env);
    const { email, code } = c.req.valid("json");
    const result = await service.verifyOtp({
      email,
      code,
      ipAddress:
        c.req.header("cf-connecting-ip") ?? c.req.header("x-forwarded-for") ?? null,
      userAgent: c.req.header("user-agent") ?? null,
    });

    c.header("Set-Cookie", result.cookie, { append: true });
    return c.json(ok(result.envelope), 200);
  });

  return router;
}
