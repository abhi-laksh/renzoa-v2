import type { MessageBatch } from "@cloudflare/workers-types";
import { PdfParseJobSchema } from "./schema/queue-message";
import { runPipeline, isPermanentError } from "./pipeline/run";
import { buildDeps, type PipelineDeps } from "./pipeline/deps";
import type { Env } from "./types";

export type { Env };

/**
 * Core batch processor. Production calls this with adapters built from `env`;
 * tests inject deterministic fakes via `deps`. Keeping the logic here (rather
 * than inline in the `queue` handler) gives a clean DI seam — the Cloudflare
 * runtime always passes an ExecutionContext as the third arg to `queue`, so we
 * must not overload that positional slot for injection.
 */
export async function handleQueueBatch(
  batch: MessageBatch<unknown>,
  env: Env,
  deps: PipelineDeps,
): Promise<void> {
  for (const message of batch.messages) {
    try {
      const job = PdfParseJobSchema.parse(message.body);
      await runPipeline(job, env, deps);
      message.ack();
    } catch (err) {
      const msg = err instanceof Error ? err.message.slice(0, 200) : "unknown error";
      console.error(`[pdf-parser] job failed: ${msg}`, { messageId: message.id });

      if (isPermanentError(err)) {
        // ack permanent failures — retrying won't help; status already marked failed in DB
        message.ack();
      } else {
        message.retry();
      }
    }
  }
}

export default {
  async queue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
    await handleQueueBatch(batch, env, buildDeps(env));
  },
};
