import type { TailorResumeStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const narrativeStrategy: TailorResumeStrategy = {
  name: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: Narrative — compelling story arc.",
      "Rules: Rewrite the summary as a 3-4 sentence career narrative that connects the candidate's arc to the role. Expand work descriptions into achievement stories (situation → action → result). Keep all dates, employers, and titles unchanged. Do not fabricate any experience.",
    ].join("\n\n");
  },
};
