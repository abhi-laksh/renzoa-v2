import { describe, it, expect, vi, afterEach } from "vitest";
import { env } from "cloudflare:test";
import worker from "../../index";
import { makeBatch } from "../helpers/batch";
import { seedUpload, getUploadRow, clearTables } from "../helpers/db";
import type { Env } from "../../types";

vi.mock("../../adapters/pdf", () => ({
  createPdfAdapter: () => ({ extractText: vi.fn().mockResolvedValue("resume text") }),
}));
vi.mock("../../adapters/r2", () => ({
  createR2Adapter: () => ({ getUpload: vi.fn().mockResolvedValue(new ArrayBuffer(100)) }),
}));

const rateLimitError = Object.assign(new Error("429: Rate limit exceeded"), { status: 429 });

vi.mock("../../adapters/ai", () => ({
  createAiAdapter: () => ({
    structureResume: vi.fn().mockRejectedValue(rateLimitError),
  }),
}));

const testEnv = env as unknown as Env;

afterEach(() => clearTables(env.DB));

describe("AI rate limit (ec-ai-rate-limited)", () => {
  it("calls message.retry() — not ack — on transient AI error", async () => {
    await seedUpload(env.DB, "upload-rl", "user-1", "uploads/user-1/file.pdf");

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-rl", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await worker.queue(batch as any, testEnv);

    expect(batch.messages[0].retry).toHaveBeenCalledOnce();
    expect(batch.messages[0].ack).not.toHaveBeenCalled();
  });

  it("does NOT mark upload as failed — status stays processing so retry can succeed", async () => {
    await seedUpload(env.DB, "upload-rl-status", "user-1", "uploads/user-1/file.pdf");

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-rl-status", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await worker.queue(batch as any, testEnv);

    const upload = await getUploadRow(env.DB, "upload-rl-status");
    expect(upload?.status).toBe("processing");
    expect(upload?.error_message).toBeNull();
  });

  it("one failing message does not affect other messages in the batch", async () => {
    await seedUpload(env.DB, "upload-ok", "user-1", "uploads/user-1/ok.pdf");
    await seedUpload(env.DB, "upload-fail", "user-1", "uploads/user-1/fail.pdf");

    // override ai mock to fail only the second call
    const { createAiAdapter } = await import("../../adapters/ai");
    const structureMock = vi.fn()
      .mockRejectedValueOnce(rateLimitError)
      .mockResolvedValueOnce({ basics: { name: "Jane" }, work: [], education: [], skills: [] });
    vi.mocked(createAiAdapter).mockReturnValue({ structureResume: structureMock });

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-fail", userId: "user-1", r2Key: "uploads/user-1/fail.pdf" },
      { type: "pdf", uploadId: "upload-ok", userId: "user-1", r2Key: "uploads/user-1/ok.pdf" },
    ]);

    await worker.queue(batch as any, testEnv);

    expect(batch.messages[0].retry).toHaveBeenCalledOnce();
    expect(batch.messages[1].ack).toHaveBeenCalledOnce();
  });
});
