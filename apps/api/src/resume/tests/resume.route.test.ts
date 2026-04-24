import { describe, expect, it, vi } from "vitest";
import { APIError } from "better-auth/api";
import { createResumeRouter } from "../resume.route";

function pdfBlob() {
  const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x0a, 0x31]); // %PDF\n1
  return new Blob([bytes], { type: "application/pdf" });
}

function makeDeps(overrides: Partial<ReturnType<typeof baseDeps>> = {}) {
  return { ...baseDeps(), ...overrides };
}

function baseDeps() {
  return {
    authService: {
      getCurrentSession: vi.fn(),
      requireCurrentSession: vi.fn(async () => ({
        user: {
          id: "user-1",
          name: "x",
          email: "x@example.com",
          emailVerified: true,
          image: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        session: {
          id: "s1",
          expiresAt: new Date().toISOString(),
          token: null,
          ipAddress: null,
          userAgent: null,
        },
      })),
    },
    resumeService: {
      uploadResume: vi.fn(async () => ({
        id: "res_1",
        title: "My Resume",
        status: "parsing" as const,
        sourceType: "upload" as const,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })),
      listResumes: vi.fn(),
      getResumeDetail: vi.fn(),
      deleteResume: vi.fn(),
      getDownload: vi.fn(),
    },
  };
}

describe("resume route", () => {
  it("returns 201 on happy path upload", async () => {
    const deps = makeDeps();
    const router = createResumeRouter(() => deps as never);
    const form = new FormData();
    form.set("file", pdfBlob(), "my.pdf");

    const res = await router.request("/upload", { method: "POST", body: form });
    expect(res.status).toBe(201);
  });

  it("returns 401 when no session", async () => {
    const deps = makeDeps();
    deps.authService.requireCurrentSession = vi
      .fn()
      .mockRejectedValue(
        new APIError("UNAUTHORIZED", { code: "UNAUTHORIZED", message: "nope" }),
      );
    const router = createResumeRouter(() => deps as never);

    const form = new FormData();
    form.set("file", pdfBlob(), "my.pdf");
    const res = await router.request("/upload", { method: "POST", body: form });
    expect(res.status).toBe(401);
  });

  it("returns 400 when no file attached", async () => {
    const deps = makeDeps();
    const router = createResumeRouter(() => deps as never);
    const form = new FormData();
    const res = await router.request("/upload", { method: "POST", body: form });
    expect(res.status).toBe(400);
  });

  it("returns 400 when service rejects non-PDF", async () => {
    const deps = makeDeps();
    deps.resumeService.uploadResume = vi
      .fn()
      .mockRejectedValue(
        new APIError("BAD_REQUEST", {
          code: "INVALID_FILE_TYPE",
          message: "bad",
        }),
      );
    const router = createResumeRouter(() => deps as never);

    const form = new FormData();
    form.set("file", pdfBlob(), "my.pdf");
    const res = await router.request("/upload", { method: "POST", body: form });
    expect(res.status).toBe(400);
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe("INVALID_FILE_TYPE");
  });

  it("returns 403 on cross-user access", async () => {
    const deps = makeDeps();
    deps.resumeService.getResumeDetail = vi
      .fn()
      .mockRejectedValue(
        new APIError("FORBIDDEN", { code: "FORBIDDEN", message: "nope" }),
      );
    const router = createResumeRouter(() => deps as never);
    const res = await router.request("/abc123");
    expect(res.status).toBe(403);
  });

  it("returns 404 on missing resume", async () => {
    const deps = makeDeps();
    deps.resumeService.getResumeDetail = vi
      .fn()
      .mockRejectedValue(
        new APIError("NOT_FOUND", { code: "NOT_FOUND", message: "nope" }),
      );
    const router = createResumeRouter(() => deps as never);
    const res = await router.request("/abc123");
    expect(res.status).toBe(404);
  });
});
