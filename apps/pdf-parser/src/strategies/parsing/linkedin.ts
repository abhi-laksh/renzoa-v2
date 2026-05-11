import type { ParsingStrategy } from "./index";
import type { PdfParseJob } from "../../schema/queue-message";
import type { Env } from "../../types";
import { createR2Adapter } from "../../adapters/r2";
import { PermanentError } from "../../pipeline/errors";

export class LinkedInParsingStrategy implements ParsingStrategy {
  async extract(job: PdfParseJob, env: Env): Promise<string> {
    if (job.type !== "linkedin") throw new Error("LinkedInParsingStrategy called with non-linkedin job");

    // small payload stored in KV by api during /linkedin sync
    if (job.kvKey) {
      const raw = await env.KV.get(job.kvKey);
      if (!raw) throw new PermanentError(`KV key not found: ${job.kvKey}`);
      return raw;
    }

    // oversized payload stored in R2
    if (job.r2Key) {
      const r2 = createR2Adapter(env.R2);
      const bytes = await r2.getUpload(job.r2Key);
      if (bytes.byteLength > 512 * 1024) {
        throw new PermanentError(`LinkedIn R2 payload too large: ${bytes.byteLength} bytes`);
      }
      const decoder = new TextDecoder("utf-8", { fatal: true });
      try {
        return decoder.decode(bytes);
      } catch {
        throw new PermanentError("LinkedIn R2 payload is not valid UTF-8 text");
      }
    }

    throw new PermanentError("LinkedIn job has neither kvKey nor r2Key");
  }
}
