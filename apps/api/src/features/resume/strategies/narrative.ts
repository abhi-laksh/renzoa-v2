import type { ResumeTailorStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const narrativeStrategy: ResumeTailorStrategy = {
  name: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: narrative storytelling.",
      "Rewrite the summary and work descriptions to tell a coherent story of growth toward this role.",
      "Emphasise transferable skills, leadership, and impact. Use active, vivid verbs.",
      "Make the candidate sound like the natural fit for this specific position.",
    ].join("\n\n");
  },
};
