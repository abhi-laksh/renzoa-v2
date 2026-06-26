import type { ParsingStrategy } from "./index";
import type { PdfParseJob } from "../../schema/queue-message";
import type { Env } from "../../types";
import type { PipelineDeps } from "../../pipeline/deps";

export class PdfParsingStrategy implements ParsingStrategy {
  async extract(job: PdfParseJob, _env: Env, deps: PipelineDeps): Promise<string> {
    if (job.type !== "pdf") throw new Error("PdfParsingStrategy called with non-pdf job");

    const bytes = await deps.r2.getUpload(job.r2Key);
    return deps.pdf.extractText(bytes);
  }
}
