import { describe, it, expect, vi, afterEach } from "vitest";
import { env } from "cloudflare:test";
import worker from "../../index";
import { makeBatch } from "../helpers/batch";
import { seedUpload, getUploadRow, getResumeRow, clearTables } from "../helpers/db";
import { sampleResumeJson } from "../helpers/fixtures";
import type { Env } from "../../types";

vi.mock("../../adapters/ai", () => ({
  createAiAdapter: () => ({ structureResume: vi.fn().mockResolvedValue(sampleResumeJson) }),
}));
vi.mock("../../adapters/pdf", () => ({
  createPdfAdapter: () => ({ extractText: vi.fn().mockResolvedValue("Extracted resume text content") }),
}));
vi.mock("../../adapters/r2", () => ({
  createR2Adapter: () => ({ getUpload: vi.fn().mockResolvedValue(new ArrayBuffer(512)) }),
}));

const testEnv = env as unknown as Env;

afterEach(() => clearTables(env.DB));

describe("happy path — pdf job", () => {
  it("acks message, sets status=parsed, writes resume row", async () => {
    await seedUpload(env.DB, "upload-1", "user-1", "uploads/user-1/file.pdf");

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-1", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await worker.queue(batch as any, testEnv);

    expect(batch.messages[0].ack).toHaveBeenCalledOnce();
    expect(batch.messages[0].retry).not.toHaveBeenCalled();

    const upload = await getUploadRow(env.DB, "upload-1");
    expect(upload?.status).toBe("parsed");

    const resume = await getResumeRow(env.DB, "upload-1");
    expect(resume).not.toBeNull();
    expect(JSON.parse(resume!.json).basics.name).toBe("Jane Smith");
    expect(resume!.parse_status).toBe("complete");
  });

  it("processes multiple messages in one batch independently", async () => {
    await seedUpload(env.DB, "upload-2", "user-1", "uploads/user-1/a.pdf");
    await seedUpload(env.DB, "upload-3", "user-1", "uploads/user-1/b.pdf");

    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-2", userId: "user-1", r2Key: "uploads/user-1/a.pdf" },
      { type: "pdf", uploadId: "upload-3", userId: "user-1", r2Key: "uploads/user-1/b.pdf" },
    ]);

    await worker.queue(batch as any, testEnv);

    expect(batch.messages[0].ack).toHaveBeenCalledOnce();
    expect(batch.messages[1].ack).toHaveBeenCalledOnce();
    expect(await getUploadRow(env.DB, "upload-2")).toMatchObject({ status: "parsed" });
    expect(await getUploadRow(env.DB, "upload-3")).toMatchObject({ status: "parsed" });
  });
});
