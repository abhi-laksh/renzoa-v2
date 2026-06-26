import type { PdfParseJob } from "../../schema/queue-message";
import type { Env } from "../../types";
import type { PipelineDeps } from "../../pipeline/deps";
import { PermanentError } from "../../pipeline/errors";
import { PdfParsingStrategy } from "./pdf";
import { LinkedInParsingStrategy } from "./linkedin";

export interface ParsingStrategy {
  extract(job: PdfParseJob, env: Env, deps: PipelineDeps): Promise<string>;
}

const registry: Record<string, ParsingStrategy> = {
  pdf: new PdfParsingStrategy(),
  linkedin: new LinkedInParsingStrategy(),
};

export function getParsingStrategy(type: PdfParseJob["type"]): ParsingStrategy {
  const strategy = registry[type];
  if (!strategy) throw new PermanentError(`Unknown parsing strategy: ${type}`);
  return strategy;
}
