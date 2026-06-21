import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Style: ATS keyword optimization. Mirror terminology from the JD wherever truthful. Favor concise, scannable phrasing. Prefer `replaceWork` edits that weave in JD keywords and `addSkill` for missing JD-relevant skills already evidenced by the resume.",
    ].join("\n\n");
  },
};
