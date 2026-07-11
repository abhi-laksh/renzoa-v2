import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  key: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: ATS Keyword Optimisation.",
      "Mirror the exact keywords, phrases, and acronyms from the JD throughout the resume.",
      "Prioritise skills and tools mentioned in the JD. Keep all factual information accurate.",
      "Reorder bullet points so JD-matching achievements appear first.",
      "Return the full tailored resume as JSON conforming to the schema.",
    ].join("\n\n");
  },
};
