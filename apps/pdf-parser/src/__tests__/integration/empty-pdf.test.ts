import { describe, it, expect, vi, afterEach } from "vitest";
import { env } from "cloudflare:test";
import { handleQueueBatch } from "../../index";
import { makeBatch } from "../helpers/batch";
import { seedUpload, getUploadRow, getResumeRow, clearTables } from "../helpers/db";
import { makeDeps } from "../helpers/deps";
import { PermanentError } from "../../pipeline/errors";
import type { Env } from "../../types";

const testEnv = env as unknown as Env;

afterEach(() => clearTables(env.DB));

describe("empty / scanned PDF (ec-empty-pdf, ec-scanned-image-pdf)", () => {
  it("acks message (permanent), sets status=failed, no resume row written", async () => {
    const deps = makeDeps({
      r2: { getUpload: vi.fn().mockResolvedValue(new ArrayBuffer(0)) },
      pdf: {
        extractText: vi.fn().mockRejectedValue(
          new PermanentError("PDF contains no extractable text (scanned or empty)"),
        ),
      },
    });

    await seedUpload(env.DB, "upload-empty", "user-1", "uploads/user-1/empty.pdf");

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-empty", userId: "user-1", r2Key: "uploads/user-1/empty.pdf" },
    ]);

    await handleQueueBatch(batch as any, testEnv, deps);

    expect(batch.messages[0].ack).toHaveBeenCalledOnce();
    expect(batch.messages[0].retry).not.toHaveBeenCalled();

    const upload = await getUploadRow(env.DB, "upload-empty");
    expect(upload?.status).toBe("failed");
    expect(upload?.error_message).toContain("no extractable text");

    const resume = await getResumeRow(env.DB, "upload-empty");
    expect(resume).toBeNull();
  });

  it("acks when R2 object not found (404 → PermanentError)", async () => {
    const deps = makeDeps({
      r2: {
        getUpload: vi.fn().mockRejectedValue(
          new PermanentError("R2 object not found: uploads/missing.pdf"),
        ),
      },
    });

    await seedUpload(env.DB, "upload-404", "user-1", "uploads/missing.pdf");
    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-404", userId: "user-1", r2Key: "uploads/missing.pdf" },
    ]);

    await handleQueueBatch(batch as any, testEnv, deps);

    expect(batch.messages[0].ack).toHaveBeenCalledOnce();
    const upload = await getUploadRow(env.DB, "upload-404");
    expect(upload?.status).toBe("failed");
  });
});
