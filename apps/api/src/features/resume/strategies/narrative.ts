import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, job) {
    return [
      frameInputs(resume, job),
      "Strategy: narrative / storytelling. Rewrite the summary and work descriptions with a compelling narrative arc that connects the candidate's journey to the role. Use active voice, strong verbs, and quantified impact where possible.",
    ].join("\n\n");
  },
};