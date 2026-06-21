import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Style: narrative storytelling. Prefer a `rewriteSummary` edit that frames the candidate's trajectory toward this role. Use `replaceWork` edits sparingly to sharpen impact statements with measurable outcomes.",
    ].join("\n\n");
  },
};
