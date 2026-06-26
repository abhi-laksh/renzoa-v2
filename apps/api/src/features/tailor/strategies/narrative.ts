import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: narrative impact. Rewrite the summary and experience to tell a compelling, cohesive career story that builds toward this role. Emphasize progression, motivation, and the impact of the candidate's work using strong action verbs and outcomes. Keep it authentic to the underlying facts.",
    ].join("\n\n");
  },
};
