import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  key: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: Narrative / Storytelling.",
      "Rewrite bullet points as concise achievement stories: Situation → Action → Result.",
      "Tie each role's accomplishments to the competencies described in the JD.",
      "Use active past-tense verbs. Quantify impact where data is already present in the resume.",
      "Return the full tailored resume as JSON conforming to the schema.",
    ].join("\n\n");
  },
};
