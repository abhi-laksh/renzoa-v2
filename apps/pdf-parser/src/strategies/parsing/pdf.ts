import type { ParsingStrategy } from "./index";
import type { PdfParseJob } from "../../schema/queue-message";
import type { Env } from "../../types";
import { createR2Adapter } from "../../adapters/r2";
import { createPdfAdapter } from "../../adapters/pdf";

export class PdfParsingStrategy implements ParsingStrategy {
  async extract(job: PdfParseJob, env: Env): Promise<string> {
    if (job.type !== "pdf") throw new Error("PdfParsingStrategy called with non-pdf job");

    const r2 = createR2Adapter(env.R2);
    const pdf = createPdfAdapter();

    const bytes = await r2.getUpload(job.r2Key);
    return pdf.extractText(bytes);
  }
}
