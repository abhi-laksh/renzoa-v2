import { describe, it, expect, vi, afterEach } from "vitest";
import { env } from "cloudflare:test";
import { handleQueueBatch } from "../../index";
import { makeBatch } from "../helpers/batch";
import { seedUpload, getUploadRow, getResumeRow, clearTables } from "../helpers/db";
import { makeDeps } from "../helpers/deps";
import type { Env } from "../../types";

const testEnv = env as unknown as Env;

afterEach(() => clearTables(env.DB));

describe("ResumeBuilder partial build (ec-builder-partial-build)", () => {
  it("AI returns missing required fields → buildPartial fallback → parseStatus=partial", async () => {
    // AI returns a result where basics.name is missing — Zod fails build(), falls to buildPartial()
    const deps = makeDeps({
      ai: {
        structureResume: vi.fn().mockResolvedValue({
          // basics missing 'name' — will fail ResumeJsonSchema.parse in build()
          basics: {},
          work: [],
          education: [],
          skills: [],
        }),
      },
    });

    await seedUpload(env.DB, "upload-pb", "user-1", "uploads/user-1/file.pdf");
    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-pb", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await handleQueueBatch(batch as any, testEnv, deps);

    expect(batch.messages[0].ack).toHaveBeenCalledOnce();

    const upload = await getUploadRow(env.DB, "upload-pb");
    expect(upload?.status).toBe("parsed");

    const resume = await getResumeRow(env.DB, "upload-pb");
    expect(resume!.parse_status).toBe("partial");
  });

  it("AI returns basics-only with no work history → complete (empty arrays are valid)", async () => {
    const deps = makeDeps({
      ai: {
        structureResume: vi.fn().mockResolvedValue({
          basics: { name: "Alice" },
          work: [],
          education: [],
          skills: [],
        }),
      },
    });

    await seedUpload(env.DB, "upload-basics-only", "user-1", "uploads/user-1/file.pdf");
    const batch = makeBatch([
      { type: "pdf", uploadId: "upload-basics-only", userId: "user-1", r2Key: "uploads/user-1/file.pdf" },
    ]);

    await handleQueueBatch(batch as any, testEnv, deps);

    const resume = await getResumeRow(env.DB, "upload-basics-only");
    expect(resume!.parse_status).toBe("complete");
  });
});
