import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: ATS keyword optimisation. Mirror key terms from the job description verbatim. Rewrite bullet points to lead with action verbs that appear in the JD. Add missing skills from the JD to the skills array if the candidate plausibly has them.",
    ].join("\n\n");
  },
};
