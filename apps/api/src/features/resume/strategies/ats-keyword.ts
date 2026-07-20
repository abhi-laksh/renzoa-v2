import type { TailorStrategy } from "./types";
import { frameTailorInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameTailorInputs(resume, jd),
      "Strategy: ATS keyword optimisation. Mirror high-value keywords from the JD in the work descriptions and skills list. Prioritise skills relevant to this role. Keep bullet points concise and factual.",
    ].join("\n\n");
  },
};
