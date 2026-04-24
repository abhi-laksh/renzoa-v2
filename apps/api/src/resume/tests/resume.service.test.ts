import { describe, expect, it, vi } from "vitest";
import { APIError } from "better-auth/api";
import { createResumeService } from "../resume.service";
import type { ResumeRepository } from "../resume.types";
import type { R2Storage } from "../../lib/storage/r2";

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
      data: { fullName: "John Doe", email: "john@example.com" },
      createdAt: "2026-04-16T10:01:00.000Z",
      updatedAt: "2026-04-16T10:01:00.000Z",
    },
  ],
};

function makeRepository(overrides: Partial<ResumeRepository> = {}): ResumeRepository {
  return {
    createResume: vi.fn().mockResolvedValue(mockResume),
    updateResumeStatus: vi.fn().mockResolvedValue(undefined),
    findResumeById: vi.fn().mockResolvedValue(mockResume),
    findResumeWithSections: vi.fn().mockResolvedValue(mockResumeWithSections),
    listResumesByUser: vi.fn().mockResolvedValue({
      items: [mockResume],
      pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
    }),
    deleteResume: vi.fn().mockResolvedValue(undefined),
    createSection: vi.fn(),
    deleteAllSections: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

function makeStorage(overrides: Partial<R2Storage> = {}): R2Storage {
  return {
    upload: vi.fn().mockResolvedValue(undefined),
    download: vi.fn().mockResolvedValue(new ArrayBuffer(8)),
    delete: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

const enqueueJob = vi.fn().mockResolvedValue(undefined);

describe("resume service", () => {
  describe("uploadResume", () => {
    it("uploads file to R2, creates resume row, and enqueues parse job", async () => {
      const repository = makeRepository();
      const storage = makeStorage();
      const service = createResumeService(repository, storage, enqueueJob);

      const buffer = new ArrayBuffer(1024);
      const result = await service.uploadResume({
        userId: "user-1",
        fileBuffer: buffer,
        fileName: "my-resume.pdf",
      });

      expect(storage.upload).toHaveBeenCalled();
      expect(repository.createResume).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: "user-1",
          status: "parsing",
          sourceType: "upload",
        }),
      );
      expect(enqueueJob).toHaveBeenCalled();
      expect(result.id).toBe("res_test123");
    });

    it("rejects files over 5MB", async () => {
      const repository = makeRepository();
      const storage = makeStorage();
      const service = createResumeService(repository, storage, enqueueJob);

      const bigBuffer = new ArrayBuffer(6 * 1024 * 1024);

      await expect(
        service.uploadResume({ userId: "user-1", fileBuffer: bigBuffer, fileName: "big.pdf" }),
      ).rejects.toThrow(APIError);
    });

    it("derives title from filename when no title provided", async () => {
      const repository = makeRepository();
      const storage = makeStorage();
      const service = createResumeService(repository, storage, enqueueJob);

      await service.uploadResume({
        userId: "user-1",
        fileBuffer: new ArrayBuffer(512),
        fileName: "John_Doe_Resume.pdf",
      });

      expect(repository.createResume).toHaveBeenCalledWith(
        expect.objectContaining({ title: "John Doe Resume" }),
      );
    });

    it("uses provided title over derived one", async () => {
      const repository = makeRepository();
      const storage = makeStorage();
      const service = createResumeService(repository, storage, enqueueJob);

      await service.uploadResume({
        userId: "user-1",
        fileBuffer: new ArrayBuffer(512),
        fileName: "resume.pdf",
        title: "My Custom Title",
      });

      expect(repository.createResume).toHaveBeenCalledWith(
        expect.objectContaining({ title: "My Custom Title" }),
      );
    });
  });

  describe("getResume", () => {
    it("returns resume with sections for the owner", async () => {
      const repository = makeRepository();
      const storage = makeStorage();
      const service = createResumeService(repository, storage, enqueueJob);

      const result = await service.getResume("res_test123", "user-1");
      expect(result.id).toBe("res_test123");
      expect(result.sections).toHaveLength(1);
    });

    it("throws NOT_FOUND when resume does not exist", async () => {
      const repository = makeRepository({
        findResumeWithSections: vi.fn().mockResolvedValue(null),
      });
      const service = createResumeService(repository, makeStorage(), enqueueJob);

      await expect(service.getResume("res_missing", "user-1")).rejects.toThrow(APIError);
    });

    it("throws FORBIDDEN when resume belongs to another user", async () => {
      const repository = makeRepository();
      const service = createResumeService(repository, makeStorage(), enqueueJob);

      await expect(service.getResume("res_test123", "user-other")).rejects.toThrow(APIError);
    });
  });

  describe("deleteResume", () => {
    it("deletes from storage and DB for the owner", async () => {
      const repository = makeRepository();
      const storage = makeStorage();
      const service = createResumeService(repository, storage, enqueueJob);

      await service.deleteResume("res_test123", "user-1");

      expect(storage.delete).toHaveBeenCalledWith(mockResume.originalFileKey);
      expect(repository.deleteResume).toHaveBeenCalledWith("res_test123");
    });

    it("throws FORBIDDEN when deleting another user's resume", async () => {
      const repository = makeRepository();
      const service = createResumeService(repository, makeStorage(), enqueueJob);

      await expect(service.deleteResume("res_test123", "user-other")).rejects.toThrow(APIError);
    });
  });

  describe("downloadOriginalFile", () => {
    it("returns buffer and filename for the owner", async () => {
      const repository = makeRepository();
      const storage = makeStorage();
      const service = createResumeService(repository, storage, enqueueJob);

      const result = await service.downloadOriginalFile("res_test123", "user-1");

      expect(storage.download).toHaveBeenCalledWith(mockResume.originalFileKey);
      expect(result.fileName).toBe("resume.pdf");
    });

    it("throws FORBIDDEN when accessing another user's file", async () => {
      const service = createResumeService(makeRepository(), makeStorage(), enqueueJob);
      await expect(service.downloadOriginalFile("res_test123", "user-other")).rejects.toThrow(
        APIError,
      );
    });
  });
});
