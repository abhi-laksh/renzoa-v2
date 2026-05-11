import type { MessageBatch } from "@cloudflare/workers-types";
import { PdfParseJobSchema } from "./schema/queue-message";
import { runPipeline, isPermanentError } from "./pipeline/run";
import type { Env } from "./types";

export type { Env };

export default {
  async queue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      try {
        const job = PdfParseJobSchema.parse(message.body);
        await runPipeline(job, env);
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
  },
};
