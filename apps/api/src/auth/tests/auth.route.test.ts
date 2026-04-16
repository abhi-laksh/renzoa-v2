import { describe, expect, it, vi } from "vitest";
import { APIError } from "better-auth/api";
import { createAuthRouter } from "../auth.route";

describe("auth route", () => {
  it("returns nullable session envelope for signed-out users", async () => {
    const router = createAuthRouter(() => ({
      auth: {
        handler: vi.fn(),
      } as never,
      db: {} as never,
      repository: {} as never,
      service: {
        getCurrentSession: vi.fn().mockResolvedValue(null),
        requireCurrentSession: vi.fn(),
      },
      otpService: {
        requestOtp: vi.fn(),
        verifyOtp: vi.fn(),
      },
    }));

    const response = await router.request("/session");
    const body = (await response.json()) as {
      success: boolean;
      data: null;
      error: null;
    };

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toBeNull();
  });

  it("returns unauthorized envelope for protected endpoint without session", async () => {
    const router = createAuthRouter(() => ({
      auth: {
        handler: vi.fn(),
      } as never,
      db: {} as never,
      repository: {} as never,
      service: {
        getCurrentSession: vi.fn(),
        requireCurrentSession: vi.fn().mockRejectedValue(
          new APIError("UNAUTHORIZED", {
            code: "UNAUTHORIZED",
            message: "Authentication is required.",
          }),
        ),
      },
      otpService: {
        requestOtp: vi.fn(),
        verifyOtp: vi.fn(),
      },
    }));

    const response = await router.request("/me");
    const body = (await response.json()) as {
      success: boolean;
      error: {
        code: string;
      };
    };

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  it("forwards better-auth managed paths to the auth handler", async () => {
    const handler = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ redirect: false, url: "/oauth" }), {
        headers: {
          "content-type": "application/json",
        },
        status: 200,
      }),
    );
    const router = createAuthRouter(() => ({
      auth: {
        handler,
      } as never,
      db: {} as never,
      repository: {} as never,
      service: {
        getCurrentSession: vi.fn(),
        requireCurrentSession: vi.fn(),
      },
      otpService: {
        requestOtp: vi.fn(),
        verifyOtp: vi.fn(),
      },
    }));

    const response = await router.request("/sign-in/social", {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      body: JSON.stringify({
        provider: "google",
      }),
    });

    expect(response.status).toBe(200);
    expect(handler).toHaveBeenCalledOnce();
  });
});
