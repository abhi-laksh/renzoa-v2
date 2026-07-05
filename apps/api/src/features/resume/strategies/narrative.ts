import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: narrative storytelling. Rewrite the summary and work descriptions to tell a cohesive career story aligned with the role. Emphasise progression, impact, and relevance to the company mission. Keep bullet points but enrich them with quantified outcomes where possible.",
    ].join("\n\n");
  },
};
