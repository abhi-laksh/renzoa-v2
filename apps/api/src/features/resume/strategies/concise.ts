import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  key: "concise",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: Concise / One-page.",
      "Trim descriptions to 1-2 impact sentences each. Remove roles older than 10 years if needed to fit.",
      "Keep only the skills directly relevant to the JD. Shorten the summary to 2 sentences max.",
      "Preserve all factual data; only reduce verbosity.",
      "Return the full tailored resume as JSON conforming to the schema.",
    ].join("\n\n");
  },
};
