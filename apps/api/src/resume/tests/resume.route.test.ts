import { describe, expect, it, vi } from "vitest";
import { APIError } from "better-auth/api";
import { createResumeRouter } from "../resume.route";
import type { ResumeService } from "../resume.types";

const mockSession = {
  user: {
    id: "user-1",
    name: "Test User",
    email: "test@example.com",
    emailVerified: true,
    image: null,
    createdAt: "2026-04-16T10:00:00.000Z",
    updatedAt: "2026-04-16T10:00:00.000Z",
  },
  session: {
    id: "session-1",
    expiresAt: "2026-05-16T10:00:00.000Z",
    token: "tok_123",
  },
};

const mockResume = {
  id: "res_test123",
  userId: "user-1",
  title: "My Resume",
  status: "parsed" as const,
  sourceType: "upload" as const,
  originalFileKey: "resumes/user-1/res_test123/resume.pdf",
  originalFileName: "resume.pdf",
  createdAt: "2026-04-16T10:00:00.000Z",
  updatedAt: "2026-04-16T10:01:00.000Z",
};

const mockResumeWithSections = {
  ...mockResume,
  sections: [
    {
      id: "sec_001",
      resumeId: "res_test123",
      type: "personal_info" as const,
      order: 0,
      data: { fullName: "Test User" },
      createdAt: "2026-04-16T10:01:00.000Z",
      updatedAt: "2026-04-16T10:01:00.000Z",
    },
  ],
};

function makeService(overrides: Partial<ResumeService> = {}): ResumeService {
  return {
    uploadResume: vi.fn().mockResolvedValue(mockResume),
    getResume: vi.fn().mockResolvedValue(mockResumeWithSections),
    listResumes: vi.fn().mockResolvedValue({
      items: [mockResume],
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
    }),
    deleteResume: vi.fn().mockResolvedValue(undefined),
    downloadOriginalFile: vi
      .fn()
      .mockResolvedValue({ buffer: new ArrayBuffer(8), fileName: "resume.pdf" }),
    ...overrides,
  };
}

function makeRouter(service: ResumeService) {
  return createResumeRouter(() => ({ service }));
}

vi.mock("../../auth/auth.service", () => ({
  createAuthService: () => ({
    getCurrentSession: vi.fn().mockResolvedValue(mockSession),
    requireCurrentSession: vi.fn().mockResolvedValue(mockSession),
  }),
}));

vi.mock("../../auth/auth.repository", () => ({
  createAuthRepository: () => ({ findUserById: vi.fn() }),
}));

vi.mock("../../db/index", () => ({
  createDb: () => ({}),
}));

vi.mock("../../lib/better-auth", () => ({
  createBetterAuth: () => ({ api: { getSession: vi.fn() } }),
}));

describe("resume route", () => {
  describe("GET /", () => {
    it("returns a list of resumes for authenticated user", async () => {
      const router = makeRouter(makeService());
      const response = await router.request("/");
      const body = (await response.json()) as { success: boolean; data: unknown[] };

      expect(response.status).toBe(200);
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
    });
  });

  describe("GET /:id", () => {
    it("returns resume detail for the owner", async () => {
      const router = makeRouter(makeService());
      const response = await router.request("/res_test123");
      const body = (await response.json()) as { success: boolean; data: { id: string } };

      expect(response.status).toBe(200);
      expect(body.data.id).toBe("res_test123");
    });

    it("returns 404 when resume does not exist", async () => {
      const router = makeRouter(
        makeService({
          getResume: vi.fn().mockRejectedValue(
            new APIError("NOT_FOUND", { code: "NOT_FOUND", message: "Resume not found." }),
          ),
        }),
      );
      const response = await router.request("/res_missing");
      expect(response.status).toBe(404);
    });

    it("returns 403 when resume belongs to another user", async () => {
      const router = makeRouter(
        makeService({
          getResume: vi.fn().mockRejectedValue(
            new APIError("FORBIDDEN", {
              code: "FORBIDDEN",
              message: "You do not have access to this resume.",
            }),
          ),
        }),
      );
      const response = await router.request("/res_other");
      expect(response.status).toBe(403);
    });
  });

  describe("DELETE /:id", () => {
    it("returns deleted true on success", async () => {
      const router = makeRouter(makeService());
      const response = await router.request("/res_test123", { method: "DELETE" });
      const body = (await response.json()) as { success: boolean; data: { deleted: boolean } };

      expect(response.status).toBe(200);
      expect(body.data.deleted).toBe(true);
    });

    it("returns 403 when trying to delete another user's resume", async () => {
      const router = makeRouter(
        makeService({
          deleteResume: vi.fn().mockRejectedValue(
            new APIError("FORBIDDEN", {
              code: "FORBIDDEN",
              message: "You do not have access to this resume.",
            }),
          ),
        }),
      );
      const response = await router.request("/res_other", { method: "DELETE" });
      expect(response.status).toBe(403);
    });
  });

  describe("POST /upload", () => {
    it("returns 400 when no file provided", async () => {
      const router = makeRouter(makeService());
      const formData = new FormData();

      const response = await router.request("/upload", {
        method: "POST",
        body: formData,
      });

      expect(response.status).toBe(400);
    });

    it("returns 400 when non-PDF file is uploaded", async () => {
      const router = makeRouter(makeService());
      const formData = new FormData();
      formData.append("file", new File(["content"], "resume.docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));

      const response = await router.request("/upload", {
        method: "POST",
        body: formData,
      });

      expect(response.status).toBe(400);
    });
  });
});
