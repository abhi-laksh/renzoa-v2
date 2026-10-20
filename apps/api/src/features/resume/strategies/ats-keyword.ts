import type { TailorStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  key: "ats-keyword",
  systemPrompt:
    "You are a resume tailoring assistant. Rewrite the resume to maximise ATS keyword alignment with the job description. Mirror exact phrasing from the JD in skills and work descriptions. Do not invent experience. Return the full resume JSON matching the provided schema.",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: ATS keyword optimisation. Mirror exact keywords and phrases from the JD. Prioritise skill matches. Keep all factual details accurate.",
    ].join("\n\n");
  },
};
