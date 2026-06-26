import { describe, it, expect, vi, afterEach } from "vitest";
import { env } from "cloudflare:test";
import { handleQueueBatch } from "../../index";
import { makeBatch } from "../helpers/batch";
import { seedUpload, getUploadRow, clearTables } from "../helpers/db";
import { makeDeps } from "../helpers/deps";
import type { Env } from "../../types";

const rateLimitError = Object.assign(new Error("429: Rate limit exceeded"), { status: 429 });

const testEnv = env as unknown as Env;

afterEach(() => clearTables(env.DB));

describe("AI rate limit (ec-ai-rate-limited)", () => {
  it("calls message.retry() — not ack — on transient AI error", async () => {
    const deps = makeDeps({
      ai: { structureResume: vi.fn().mockRejectedValue(rateLimitError) },
    });

    await seedUpload(env.DB, "upload-rl", "user-1", "uploads/user-1/file.pdf");

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-rl", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await handleQueueBatch(batch as any, testEnv, deps);

    expect(batch.messages[0].retry).toHaveBeenCalledOnce();
    expect(batch.messages[0].ack).not.toHaveBeenCalled();
  });

  it("does NOT mark upload as failed — status stays processing so retry can succeed", async () => {
    const deps = makeDeps({
      ai: { structureResume: vi.fn().mockRejectedValue(rateLimitError) },
    });

    await seedUpload(env.DB, "upload-rl-status", "user-1", "uploads/user-1/file.pdf");

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-rl-status", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await handleQueueBatch(batch as any, testEnv, deps);

    const upload = await getUploadRow(env.DB, "upload-rl-status");
    expect(upload?.status).toBe("processing");
    expect(upload?.error_message).toBeNull();
  });

  it("one failing message does not affect other messages in the batch", async () => {
    await seedUpload(env.DB, "upload-ok", "user-1", "uploads/user-1/ok.pdf");
    await seedUpload(env.DB, "upload-fail", "user-1", "uploads/user-1/fail.pdf");

    // ai fails the first call (upload-fail), succeeds on the second (upload-ok)
    const structureMock = vi
      .fn()
      .mockRejectedValueOnce(rateLimitError)
      .mockResolvedValueOnce({ basics: { name: "Jane" }, work: [], education: [], skills: [] });
    const deps = makeDeps({ ai: { structureResume: structureMock } });

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-fail", userId: "user-1", r2Key: "uploads/user-1/fail.pdf" },
      { type: "pdf", uploadId: "upload-ok", userId: "user-1", r2Key: "uploads/user-1/ok.pdf" },
    ]);

    await handleQueueBatch(batch as any, testEnv, deps);

    expect(batch.messages[0].retry).toHaveBeenCalledOnce();
    expect(batch.messages[1].ack).toHaveBeenCalledOnce();
  });
});
