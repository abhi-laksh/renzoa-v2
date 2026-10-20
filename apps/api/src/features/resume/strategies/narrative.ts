import type { TailorStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  key: "narrative",
  systemPrompt:
    "You are a resume tailoring assistant. Rewrite the resume with a strong narrative arc that connects the candidate's background directly to the role. Use compelling, human-readable language. Return the full resume JSON matching the provided schema.",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: narrative. Craft a coherent story connecting the candidate's experience to the role. Emphasise impact and progression. Use active voice.",
    ].join("\n\n");
  },
};
