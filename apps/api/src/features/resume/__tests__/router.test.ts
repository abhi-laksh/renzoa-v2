import { describe, expect, it, vi } from "vitest";
import { appRouter } from "../../../trpc/router";
import type { AppContext, Env } from "../../../trpc/context";
import type { ResumeRow, UploadRow } from "../../../db/schema";

function makeResumeRow(overrides: Partial<ResumeRow> = {}): ResumeRow {
  return {
    id: "res_1",
    userId: "user-1",
    uploadId: "upl_1",
    json: JSON.stringify({
      basics: { name: "Jane Doe", headline: "Engineer", links: [] },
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
    createdAt: 1000,
    updatedAt: 1000,
    ...overrides,
  } as ResumeRow;
}

function makeUploadRow(overrides: Partial<UploadRow> = {}): UploadRow {
  return {
    id: "upl_1",
    userId: "user-1",
    fileKey: "key",
    fileName: "cv.pdf",
    fileSizeBytes: 100,
    status: "parsed",
    errorMessage: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  } as UploadRow;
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
    env: {} as unknown as Env,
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
    jobsRepo: {} as never,
    ...overrides,
  };
}

describe("resume router", () => {
  it("list returns summaries derived from stored resume json", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.resume.list({ limit: 20 });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({
      id: "res_1",
      name: "Jane Doe",
      headline: "Engineer",
    });
  });

  it("get returns full resume data for an owned resumeId", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.resume.get({ resumeId: "res_1" });

    expect(result.id).toBe("res_1");
    expect(result.data?.basics.name).toBe("Jane Doe");
  });

  it("get throws NOT_FOUND when resume does not exist", async () => {
    const ctx = makeCtx({
      resumeRepo: { getById: vi.fn(async () => null) } as never,
    });
    const caller = appRouter.createCaller(ctx);

    await expect(caller.resume.get({ resumeId: "missing" })).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("getByUploadId returns resume tied to that upload", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.resume.getByUploadId({ uploadId: "upl_1" });
    expect(result.uploadId).toBe("upl_1");
  });

  it("status reflects upload status and links resumeId once parsed", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.resume.status({ uploadId: "upl_1" });
    expect(result).toMatchObject({
      uploadId: "upl_1",
      status: "parsed",
      resumeId: "res_1",
      error: null,
    });
  });

  it("status throws NOT_FOUND when upload belongs to another user", async () => {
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
