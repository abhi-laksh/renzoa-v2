import type { TailorStrategy } from "./types";
import { frameTailorInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameTailorInputs(resume, jd),
      "Strategy: narrative storytelling. Reframe work descriptions to tell a cohesive career story aligned with this role. Emphasise growth, impact, and outcomes. Use strong action verbs. Keep the tone professional but engaging.",
    ].join("\n\n");
  },
};
