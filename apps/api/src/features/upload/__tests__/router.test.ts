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
    resumeRepo: {} as never,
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

    expect(result).toMatchObject({ uploadId: expect.any(String) });
    expect(ctx.uploadRepo.insertUpload).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "user-1", status: "queued" }),
    );
  });

  it("rejects files that exceed MAX_UPLOAD_BYTES", async () => {
    const ctx = makeCtx();
    const caller = appRouter.createCaller(ctx);

    const bigFile = pdfBytes(6 * 1024 * 1024);

    await expect(
      caller.upload.resume({
        fileName: "big.pdf",
        contentType: "application/pdf",
        fileBase64: toBase64(bigFile),
      }),
    ).rejects.toMatchObject({
      code: "BAD_REQUEST",
    });

    expect(ctx.uploadRepo.insertUpload).not.toHaveBeenCalled();
  });
});
