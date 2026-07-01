import type { ResumeTailorStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const atsKeywordStrategy: ResumeTailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: ATS keyword optimisation.",
      "Mirror exact keywords and phrases from the job description throughout the resume.",
      "Prioritise skills and tools that appear in the JD. Keep achievements concrete and quantified.",
      "Do not fabricate experience. Reorder and rephrase existing content to maximise ATS score.",
    ].join("\n\n");
  },
};
