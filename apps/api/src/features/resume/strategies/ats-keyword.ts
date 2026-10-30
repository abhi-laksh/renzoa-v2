import type { TailorResumeStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const atsKeywordStrategy: TailorResumeStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: ATS keyword optimisation.",
      "Rules: Mirror exact keywords and phrases from the JD in the summary, work descriptions, and skills. Quantify achievements where possible. Keep all dates, employers, and titles unchanged. Do not fabricate any experience.",
    ].join("\n\n");
  },
};
