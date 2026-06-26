import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: narrative. Rewrite the summary as a cohesive story connecting the candidate's trajectory to this role. Favor flowing prose in work descriptions over bullet density. Keep all facts truthful.",
    ].join("\n\n");
  },
};
