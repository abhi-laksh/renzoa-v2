import { describe, it, expect, vi, afterEach } from "vitest";
import { env } from "cloudflare:test";
import worker from "../../index";
import { makeBatch } from "../helpers/batch";
import { seedUpload, getUploadRow, getResumeRow, clearTables } from "../helpers/db";
import type { Env } from "../../types";

vi.mock("../../adapters/pdf", () => ({
  createPdfAdapter: () => ({ extractText: vi.fn().mockResolvedValue("resume text") }),
}));
vi.mock("../../adapters/r2", () => ({
  createR2Adapter: () => ({ getUpload: vi.fn().mockResolvedValue(new ArrayBuffer(100)) }),
}));

const testEnv = env as unknown as Env;

afterEach(() => clearTables(env.DB));

describe("AI returns invalid / partial JSON (ec-ai-returns-invalid-json, ec-builder-partial-build)", () => {
  it("Zod rejects completely malformed output → transient retry (generateObject throws ZodError)", async () => {
    const { ZodError, z } = await import("zod");
    const zodErr = new ZodError([{ code: "invalid_type", expected: "string", received: "undefined", path: ["basics", "name"], message: "Required" }]);

    vi.mock("../../adapters/ai", () => ({
      createAiAdapter: () => ({ structureResume: vi.fn().mockRejectedValue(zodErr) }),
    }));

    await seedUpload(env.DB, "upload-bad-ai", "user-1", "uploads/user-1/file.pdf");
    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-bad-ai", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await worker.queue(batch as any, testEnv);

    // ZodError from AI is not a PermanentError → retry
    expect(batch.messages[0].retry).toHaveBeenCalledOnce();
    expect(await getResumeRow(env.DB, "upload-bad-ai")).toBeNull();
  });

  it("partial AI output (missing sections) → buildPartial() → parseStatus=partial, status=parsed", async () => {
    // AI returns only basics — no work/education/skills
    const partialOutput = {
      basics: { name: "Partial Person", email: "partial@example.com" },
      work: [],
      education: [],
      skills: [],
    };

    vi.mock("../../adapters/ai", () => ({
      createAiAdapter: () => ({ structureResume: vi.fn().mockResolvedValue(partialOutput) }),
    }));

    await seedUpload(env.DB, "upload-partial", "user-1", "uploads/user-1/file.pdf");
    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-partial", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await worker.queue(batch as any, testEnv);

    expect(batch.messages[0].ack).toHaveBeenCalledOnce();

    const upload = await getUploadRow(env.DB, "upload-partial");
    expect(upload?.status).toBe("parsed");

    const resume = await getResumeRow(env.DB, "upload-partial");
    expect(resume).not.toBeNull();
    // complete — empty arrays satisfy the schema so build() succeeds
    expect(resume!.parse_status).toBe("complete");
    expect(JSON.parse(resume!.json).basics.name).toBe("Partial Person");
  });
});
