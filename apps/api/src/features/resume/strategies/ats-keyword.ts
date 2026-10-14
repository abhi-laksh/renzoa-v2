import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: ATS keyword optimisation.",
      "Mirror exact keywords and phrases from the JD in the summary, skills, and work entries.",
      "Do not invent experience. Keep dates, company names, and titles unchanged.",
      "Expand skills list with relevant JD keywords the candidate plausibly has.",
    ].join("\n\n");
  },
};
