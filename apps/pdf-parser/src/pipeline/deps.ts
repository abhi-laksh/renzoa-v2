import type { Env } from "../types";
import { createR2Adapter, type R2Adapter } from "../adapters/r2";
import { createPdfAdapter, type PdfAdapter } from "../adapters/pdf";
import { createAiAdapter, type AiAdapter } from "../adapters/ai";

/**
 * Injectable adapters for the parse pipeline. Production builds these from
 * `env` via {@link buildDeps}; tests pass deterministic fakes so the real
 * R2/pdf/AI adapters never run. (`vitest-pool-workers` does not apply
 * `vi.mock` to deep module imports, so DI is the reliable seam.)
 */
export interface PipelineDeps {
  r2: R2Adapter;
  pdf: PdfAdapter;
  ai: AiAdapter;
}

export function buildDeps(env: Env): PipelineDeps {
  return {
    r2: createR2Adapter(env.R2),
    pdf: createPdfAdapter(),
    ai: createAiAdapter(env.OPENAI_API_KEY, env.AI_MODEL ?? "gpt-4o-mini"),
  };
}
