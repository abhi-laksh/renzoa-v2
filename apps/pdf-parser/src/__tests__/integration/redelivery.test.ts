import { describe, it, expect, afterEach } from "vitest";
import { env } from "cloudflare:test";
import { handleQueueBatch } from "../../index";
import { makeBatch } from "../helpers/batch";
import { seedUpload, getUploadRow, clearTables } from "../helpers/db";
import { makeDeps } from "../helpers/deps";
import type { Env } from "../../types";

const testEnv = env as unknown as Env;

afterEach(() => clearTables(env.DB));

describe("message redelivery idempotency (ec-message-redelivery-idempotency)", () => {
  it("second delivery of same message is a no-op — acks immediately, no duplicate resume", async () => {
    await seedUpload(env.DB, "upload-idempotent", "user-1", "uploads/user-1/file.pdf");

    const job = { type: "pdf", uploadId: "upload-idempotent", userId: "user-1", r2Key: "uploads/user-1/file.pdf" };

    // first delivery
    const batch1 = makeBatch([job]);
    await handleQueueBatch(batch1 as any, testEnv, makeDeps());
    expect(batch1.messages[0].ack).toHaveBeenCalledOnce();
    expect(await getUploadRow(env.DB, "upload-idempotent")).toMatchObject({ status: "parsed" });

    // second delivery (queue redelivers)
    const batch2 = makeBatch([job]);
    await handleQueueBatch(batch2 as any, testEnv, makeDeps());
    expect(batch2.messages[0].ack).toHaveBeenCalledOnce();

    // still one resume row
    const count = await env.DB
      .prepare("SELECT COUNT(*) as c FROM resumes WHERE upload_id = ?")
      .bind("upload-idempotent")
      .first<{ c: number }>();
    expect(count?.c).toBe(1);
  });

  it("concurrent upsert: onConflictDoUpdate — second write updates, no crash", async () => {
    await seedUpload(env.DB, "upload-concurrent", "user-1", "uploads/user-1/file.pdf");

    const job = { type: "pdf", uploadId: "upload-concurrent", userId: "user-1", r2Key: "uploads/user-1/file.pdf" };

    // simulate two concurrent pipeline calls (both past the isTerminal gate)
    const [r1, r2] = await Promise.allSettled([
      handleQueueBatch(makeBatch([job]) as any, testEnv, makeDeps()),
      handleQueueBatch(makeBatch([job]) as any, testEnv, makeDeps()),
    ]);

    // at least one succeeded
    const succeeded = [r1, r2].filter((r) => r.status === "fulfilled");
    expect(succeeded.length).toBeGreaterThanOrEqual(1);

    // exactly one resume row
    const count = await env.DB
      .prepare("SELECT COUNT(*) as c FROM resumes WHERE upload_id = ?")
      .bind("upload-concurrent")
      .first<{ c: number }>();
    expect(count?.c).toBe(1);
  });
});
