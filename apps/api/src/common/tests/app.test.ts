import { describe, expect, it } from "vitest";
import { createApp } from "../../index";

const app = createApp();
const mockEnv = {
  BETTER_AUTH_SECRET: "test-secret",
  BETTER_AUTH_URL: "http://localhost:8787",
  CACHE: {} as KVNamespace,
  DB: {} as D1Database,
  FILES: {} as R2Bucket,
  GOOGLE_CLIENT_ID: "test-google-client-id",
  GOOGLE_CLIENT_SECRET: "test-google-client-secret",
  TASK_QUEUE: {} as Queue,
  WEB_ORIGIN: "http://localhost:3000",
};

describe("api foundation", () => {
  it("returns health payload", async () => {
    const response = await app.request("/health", {
      headers: { "cf-connecting-ip": "10.0.0.1" },
    }, mockEnv);
    const body = (await response.json()) as {
      success: boolean;
      data: {
        status: string;
      };
      error: null;
      meta: {
        timestamp: string;
      };
    };

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data.status).toBe("ok");
    expect(body.error).toBeNull();
    expect(body.meta.timestamp).toBeTypeOf("string");
  });

  it("returns not found payload", async () => {
    const response = await app.request("/missing", {
      headers: { "cf-connecting-ip": "10.0.0.2" },
    }, mockEnv);
    const body = (await response.json()) as {
      success: boolean;
      data: null;
      error: {
        code: string;
      };
    };

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("NOT_FOUND");
    expect(body.data).toBeNull();
  });

  it("adds cors headers", async () => {
    const response = await app.request("/health", {
      headers: {
        "cf-connecting-ip": "10.0.0.3",
        Origin: "http://localhost:3000",
      },
    }, mockEnv);

    expect(response.headers.get("access-control-allow-origin")).toBe("http://localhost:3000");
  });

  it("formats unhandled errors", async () => {
    const response = await app.request("/debug/error", {
      headers: { "cf-connecting-ip": "10.0.0.4" },
    }, mockEnv);
    const body = (await response.json()) as {
      success: boolean;
      error: {
        code: string;
      };
    };

    expect(response.status).toBe(500);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("INTERNAL_ERROR");
  });

  it("rate limits after threshold", async () => {
    await app.request("/limited-check", { headers: { "cf-connecting-ip": "1.1.1.1" } }, mockEnv);
    await app.request("/limited-check", { headers: { "cf-connecting-ip": "1.1.1.1" } }, mockEnv);
    await app.request("/limited-check", { headers: { "cf-connecting-ip": "1.1.1.1" } }, mockEnv);
    const response = await app.request("/limited-check", {
      headers: { "cf-connecting-ip": "1.1.1.1" },
    }, mockEnv);
    const body = (await response.json()) as {
      success: boolean;
      error: {
        code: string;
      };
    };

    expect(response.status).toBe(429);
    expect(body.success).toBe(false);
    expect(body.error.code).toBe("RATE_LIMITED");
  });

  it("serves root openapi json", async () => {
    const response = await app.request("/openapi.json", undefined, mockEnv);

    expect(response.status).toBe(200);
  });
});
