import { describe, expect, it, vi } from "vitest";
import { appRouter } from "../../../trpc/router";
import type { AppContext } from "../../../trpc/context";
import type { ResumeRow, UploadRow } from "../../../db/schema";

function makeResumeRow(overrides: Partial<ResumeRow> = {}): ResumeRow {
  return {
    id: "res_1",
    userId: "user-1",
    uploadId: "upl_1",
    json: JSON.stringify({
      basics: { name: "Ada Lovelace", headline: "Engineer", links: [] },
      work: [],
      education: [],
      projects: [],
      certifications: [],
      languages: [],
      skills: [],
      parseStatus: "complete",
    }),
    parseStatus: "complete",
    title: null,
    content: null,
    createdAt: 1,
    updatedAt: 1,
    ...overrides,
  };
}

function makeUploadRow(overrides: Partial<UploadRow> = {}): UploadRow {
  return {
    id: "upl_1",
    userId: "user-1",
    fileKey: "uploads/user-1/upl_1.pdf",
    fileName: "resume.pdf",
    fileSizeBytes: 1024,
    status: "parsed",
    errorMessage: null,
    createdAt: new Date(1),
    updatedAt: new Date(1),
    ...overrides,
  };
}

function makeCtx(overrides: Partial<AppContext> = {}): AppContext {
  const resumeRepo = {
    list: vi.fn(async () => ({ items: [makeResumeRow()], nextCursor: null })),
    getById: vi.fn(async () => makeResumeRow()),
    findByUploadId: vi.fn(async () => makeResumeRow()),
  } as never;

  const uploadRepo = {
    findById: vi.fn(async () => makeUploadRow()),
  } as never;

  return {
    honoCtx: {} as never,
    env: {} as never,
    db: {} as never,
    kv: {} as never,
    user: {
      id: "user-1",
      email: "u@example.com",
      name: null,
      picture: null,
    },
    authRepo: {} as never,
    uploadRepo,
    resumeRepo,
    ...overrides,
  } as AppContext;
}

describe("resume — tRPC router", () => {
  it("list returns summaries with name/headline from parsed JSON", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.resume.list({ limit: 20 });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      id: "res_1",
      uploadId: "upl_1",
      parseStatus: "complete",
      name: "Ada Lovelace",
      headline: "Engineer",
    });
    expect(result.nextCursor).toBeNull();
  });

  it("get returns NOT_FOUND when resume is missing", async () => {
    const ctx = makeCtx({
      resumeRepo: { getById: vi.fn(async () => null) } as never,
    });
    const caller = appRouter.createCaller(ctx);

    await expect(caller.resume.get({ resumeId: "missing" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("getByUploadId returns parsed detail", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.resume.getByUploadId({ uploadId: "upl_1" });

    expect(result.id).toBe("res_1");
    expect(result.data?.basics.name).toBe("Ada Lovelace");
  });

  it("status reports upload status and linked resume id", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.resume.status({ uploadId: "upl_1" });

    expect(result).toEqual({
      uploadId: "upl_1",
      uploadStatus: "parsed",
      errorMessage: null,
      resumeId: "res_1",
    });
  });

  it("status returns resumeId null while still processing", async () => {
    const ctx = makeCtx({
      uploadRepo: {
        findById: vi.fn(async () => makeUploadRow({ status: "processing" })),
      } as never,
      resumeRepo: { findByUploadId: vi.fn(async () => null) } as never,
    });
    const caller = appRouter.createCaller(ctx);

    const result = await caller.resume.status({ uploadId: "upl_1" });

    expect(result.uploadStatus).toBe("processing");
    expect(result.resumeId).toBeNull();
  });

  it("status NOT_FOUND when upload belongs to another user", async () => {
    const ctx = makeCtx({
      uploadRepo: {
        findById: vi.fn(async () => makeUploadRow({ userId: "someone-else" })),
      } as never,
    });
    const caller = appRouter.createCaller(ctx);

    await expect(caller.resume.status({ uploadId: "upl_1" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("UNAUTHORIZED when no session", async () => {
    const ctx = makeCtx({ user: null });
    const caller = appRouter.createCaller(ctx);

    await expect(caller.resume.list({ limit: 20 })).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });
});
