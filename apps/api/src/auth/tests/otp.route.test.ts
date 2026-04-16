import { describe, expect, it, vi } from "vitest";
import { APIError } from "better-auth/api";
import { createAuthRouter } from "../auth.route";

function buildDeps(overrides: {
  requestOtp?: ReturnType<typeof vi.fn>;
  verifyOtp?: ReturnType<typeof vi.fn>;
}) {
  return () => ({
    auth: { handler: vi.fn() } as never,
    db: {} as never,
    repository: {} as never,
    service: {
      getCurrentSession: vi.fn(),
      requireCurrentSession: vi.fn(),
    },
    otpService: {
      requestOtp: overrides.requestOtp ?? vi.fn().mockResolvedValue(undefined),
      verifyOtp: overrides.verifyOtp ?? vi.fn(),
    },
  });
}

describe("otp route", () => {
  it("returns { sent: true } for the request endpoint", async () => {
    const requestOtp = vi.fn().mockResolvedValue(undefined);
    const router = createAuthRouter(buildDeps({ requestOtp }));

    const response = await router.request("/otp/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "a@b.co" }),
    });

    expect(response.status).toBe(200);
    const body = (await response.json()) as { success: boolean; data: { sent: boolean } };
    expect(body.data.sent).toBe(true);
    expect(requestOtp).toHaveBeenCalledWith({ email: "a@b.co" });
  });

  it("returns the same envelope for unknown emails (enumeration safety)", async () => {
    // Both paths should complete with sent:true — the service never distinguishes
    // between known and unknown emails.
    const requestOtp = vi.fn().mockResolvedValue(undefined);
    const router = createAuthRouter(buildDeps({ requestOtp }));

    const knownResponse = await router.request("/otp/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "known@b.co" }),
    });
    const unknownResponse = await router.request("/otp/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "unknown@b.co" }),
    });

    expect(await knownResponse.json()).toEqual(await unknownResponse.json());
  });

  it("attaches Set-Cookie on successful verify", async () => {
    const verifyOtp = vi.fn().mockResolvedValue({
      envelope: {
        user: {
          id: "u1",
          name: "u",
          email: "a@b.co",
          emailVerified: true,
          image: null,
          createdAt: "2026-04-07T00:00:00.000Z",
          updatedAt: "2026-04-07T00:00:00.000Z",
        },
        session: {
          id: "s1",
          expiresAt: "2026-04-14T00:00:00.000Z",
          token: "tok",
        },
      },
      cookie: "better-auth.session_token=tok; Path=/; HttpOnly",
    });
    const router = createAuthRouter(buildDeps({ verifyOtp }));

    const response = await router.request("/otp/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "a@b.co", code: "123456" }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("set-cookie")).toMatch(/better-auth\.session_token=tok/);
  });

  it("surfaces OTP_COOLDOWN as a 429 envelope", async () => {
    const requestOtp = vi.fn().mockRejectedValue(
      new APIError("TOO_MANY_REQUESTS", {
        code: "OTP_COOLDOWN",
        message: "Please wait before requesting another code.",
      }),
    );
    const router = createAuthRouter(buildDeps({ requestOtp }));

    const response = await router.request("/otp/request", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "a@b.co" }),
    });

    expect(response.status).toBe(429);
    const body = (await response.json()) as { success: boolean; error: { code: string } };
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("OTP_COOLDOWN");
  });

  it("surfaces OTP_INVALID as a 400 envelope", async () => {
    const verifyOtp = vi.fn().mockRejectedValue(
      new APIError("BAD_REQUEST", {
        code: "OTP_INVALID",
        message: "Invalid verification code.",
      }),
    );
    const router = createAuthRouter(buildDeps({ verifyOtp }));

    const response = await router.request("/otp/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email: "a@b.co", code: "123456" }),
    });

    expect(response.status).toBe(400);
    const body = (await response.json()) as { error: { code: string } };
    expect(body.error.code).toBe("OTP_INVALID");
  });
});
