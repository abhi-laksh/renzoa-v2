import { describe, expect, it, vi } from "vitest";
import { TRPCError } from "@trpc/server";
import { appRouter } from "../../../trpc/router";
import type { AppContext, Env } from "../../../trpc/context";

function pdfBytes(sizeBytes?: number): Uint8Array {
  if (sizeBytes !== undefined) {
    const buf = new Uint8Array(sizeBytes);
    buf.set([0x25, 0x50, 0x44, 0x46]); // %PDF magic bytes
    return buf;
  }
  return new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x0a]);
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

function makeBucket() {
  return {
    put: vi.fn(async () => undefined),
    delete: vi.fn(async () => undefined),
    get: vi.fn(),
  } as unknown as R2Bucket;
}

function makeQueue() {
  return {
    send: vi.fn(async () => undefined),
  } as unknown as Queue<unknown>;
}

function makeCtx(overrides: Partial<AppContext> = {}): AppContext {
  const env = {
    FILES: makeBucket(),
    TASK_QUEUE: makeQueue(),
  } as unknown as Env;

  const uploadRepo = {
    insertUpload: vi.fn(async () => undefined),
    updateUploadStatus: vi.fn(async () => undefined),
    findById: vi.fn(async () => null),
  } as never;

  return {
    honoCtx: {} as never,
    env,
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
    jobsRepo: {} as never,
    artifactsRepo: {} as never,
    ai: {} as never,
    aiFactory: () => ({}) as never,
    ...overrides,
  };
}

describe("upload.resume — tRPC route", () => {
  it("returns uploadId on happy path", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.upload.resume({
      fileName: "cv.pdf",
      contentType: "application/pdf",
      fileBase64: toBase64(pdfBytes()),
    });

    expect(result.uploadId).toMatch(/^upl_/);
  });

  it("passes userId from session to service", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    await caller.upload.resume({
      fileName: "cv.pdf",
      contentType: "application/pdf",
      fileBase64: toBase64(pdfBytes()),
    });

    expect(ctx.uploadRepo.insertUpload).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-1" }),
    );
  });

  it("UNAUTHORIZED when no session", async () => {
    const ctx = makeCtx({ user: null });
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.upload.resume({
        fileName: "cv.pdf",
        contentType: "application/pdf",
        fileBase64: toBase64(pdfBytes()),
      }),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("BAD_REQUEST FILE_TOO_LARGE before service call when payload exceeds 5MB", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const err = await caller.upload
      .resume({
        fileName: "huge.pdf",
        contentType: "application/pdf",
        fileBase64: toBase64(pdfBytes(5 * 1024 * 1024 + 1)),
      })
      .catch((e) => e);

    expect(err).toBeInstanceOf(TRPCError);
    expect((err as TRPCError).code).toBe("BAD_REQUEST");
    expect((err as TRPCError).message).toBe("FILE_TOO_LARGE");
    expect(ctx.uploadRepo.insertUpload).not.toHaveBeenCalled();
  });

  it("BAD_REQUEST INVALID_FILE_TYPE when magic bytes fail", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.upload.resume({
        fileName: "fake.pdf",
        contentType: "application/pdf",
        fileBase64: toBase64(new TextEncoder().encode("not a pdf")),
      }),
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
      message: "INVALID_FILE_TYPE",
    });
  });
});
