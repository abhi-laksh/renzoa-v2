import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: ATS keyword optimization. Mirror the exact terminology, hard skills, and role-specific phrasing from the job description wherever the candidate's real experience supports it. Surface matching keywords near the top of summaries and bullet points so applicant-tracking systems score a strong match. Do not stuff irrelevant keywords or fabricate skills.",
    ].join("\n\n");
  },
};
