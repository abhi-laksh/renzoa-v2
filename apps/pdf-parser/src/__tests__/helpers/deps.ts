import { vi } from "vitest";
import type { PipelineDeps } from "../../pipeline/deps";
import { sampleResumeJson } from "./fixtures";

/**
 * Build deterministic pipeline deps for integration tests. Each adapter is a
 * vi.fn fake so tests never hit the real R2/pdf/AI adapters (which
 * vitest-pool-workers cannot vi.mock at the deep-import level). Override any
 * adapter to exercise a specific branch.
 */
export function makeDeps(overrides: Partial<PipelineDeps> = {}): PipelineDeps {
  return {
    r2: { getUpload: vi.fn().mockResolvedValue(new ArrayBuffer(512)) },
    pdf: { extractText: vi.fn().mockResolvedValue("Extracted resume text content") },
    ai: { structureResume: vi.fn().mockResolvedValue(sampleResumeJson) },
    ...overrides,
  };
}
