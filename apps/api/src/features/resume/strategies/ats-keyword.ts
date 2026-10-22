import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, job) {
    return [
      frameInputs(resume, job),
      "Strategy: ATS keyword optimisation. Weave keywords from the JD into the summary, skills, and work descriptions. Preserve factual accuracy — do not invent experience.",
    ].join("\n\n");
  },
};