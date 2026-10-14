import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: narrative / story-driven tailoring.",
      "Rewrite the summary and work descriptions to tell a cohesive career story aimed at this role.",
      "Highlight 2-3 concrete achievements that map directly to the JD's requirements.",
      "Use active voice, specific metrics where available, and natural professional language.",
      "Do not invent facts; preserve all dates, company names, and titles unchanged.",
    ].join("\n\n");
  },
};
