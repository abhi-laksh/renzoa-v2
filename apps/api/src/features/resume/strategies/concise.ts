import type { TailorStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  key: "concise",
  systemPrompt:
    "You are a resume tailoring assistant. Rewrite the resume to be as concise as possible while retaining all relevant experience for this role. Remove filler, shorten bullets to their strongest form. Return the full resume JSON matching the provided schema.",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: concise. Trim every bullet to its strongest 1-line form. Remove experience irrelevant to this role. Keep the output lean.",
    ].join("\n\n");
  },
};
