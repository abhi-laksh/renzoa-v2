import { describe, expect, it, vi } from "vitest";
import { APIError } from "better-auth/api";
import { createResumeService } from "../resume.service";

function pdfBuffer(extra = "") {
  const header = "%PDF-1.4\n" + extra;
  return new TextEncoder().encode(header).buffer as ArrayBuffer;
}

function nonPdfBuffer() {
  return new TextEncoder().encode("PK not a pdf").buffer as ArrayBuffer;
}

function makeDeps() {
  const repository = {
    createResume: vi.fn(async (row: Record<string, unknown>) => ({
      ...row,
      rawText: null,
      errorMessage: null,
      createdAt: new Date("2026-04-21T00:00:00Z"),
      updatedAt: new Date("2026-04-21T00:00:00Z"),
    })),
    getResumeById: vi.fn(),
    listResumesByUser: vi.fn(),
    deleteResume: vi.fn(),
    updateResumeStatus: vi.fn(),
    getSectionsForResume: vi.fn(),
    replaceResumeSections: vi.fn(),
  };
  const bucket = {
    put: vi.fn(async () => undefined),
    get: vi.fn(),
    delete: vi.fn(async () => undefined),
  } as unknown as R2Bucket;
  const queue = { send: vi.fn(async () => undefined) };
  return { repository, bucket, queue };
}

describe("resume service", () => {
  it("rejects non-PDF magic bytes", async () => {
    const deps = makeDeps();
    const service = createResumeService(deps as never);

    await expect(
      service.uploadResume({
        userId: "u1",
        fileBuffer: nonPdfBuffer(),
        fileName: "r.pdf",
      }),
    ).rejects.toBeInstanceOf(APIError);
  });

  it("rejects files above 5MB", async () => {
    const deps = makeDeps();
    const service = createResumeService(deps as never);
    const huge = new ArrayBuffer(5 * 1024 * 1024 + 1);
    new Uint8Array(huge).set([0x25, 0x50, 0x44, 0x46]);

    await expect(
      service.uploadResume({
        userId: "u1",
        fileBuffer: huge,
        fileName: "r.pdf",
      }),
    ).rejects.toBeInstanceOf(APIError);
  });

  it("uploads to R2, creates row, enqueues job", async () => {
    const deps = makeDeps();
    const service = createResumeService(deps as never);

    const result = await service.uploadResume({
      userId: "u1",
      fileBuffer: pdfBuffer(),
      fileName: "Jane.pdf",
    });

    expect(deps.bucket.put).toHaveBeenCalledOnce();
    expect(deps.repository.createResume).toHaveBeenCalledOnce();
    expect(deps.queue.send).toHaveBeenCalledWith(
      expect.objectContaining({ type: "parse-resume", userId: "u1" }),
    );
    expect(result.status).toBe("parsing");
    expect(result.title).toBe("Jane");
  });

  it("forbids access to another user's resume on detail", async () => {
    const deps = makeDeps();
    deps.repository.getResumeById.mockResolvedValue({
      id: "r1",
      userId: "other",
      title: "t",
      status: "parsed",
      sourceType: "upload",
      originalFileKey: null,
      originalFileName: null,
      rawText: null,
      errorMessage: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const service = createResumeService(deps as never);

    await expect(
      service.getResumeDetail({ userId: "me", resumeId: "r1" }),
    ).rejects.toBeInstanceOf(APIError);
  });

  it("forbids delete on another user's resume", async () => {
    const deps = makeDeps();
    deps.repository.getResumeById.mockResolvedValue({
      id: "r1",
      userId: "other",
      title: "t",
      status: "parsed",
      sourceType: "upload",
      originalFileKey: "k",
      originalFileName: null,
      rawText: null,
      errorMessage: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const service = createResumeService(deps as never);

    await expect(
      service.deleteResume({ userId: "me", resumeId: "r1" }),
    ).rejects.toBeInstanceOf(APIError);
  });
});
