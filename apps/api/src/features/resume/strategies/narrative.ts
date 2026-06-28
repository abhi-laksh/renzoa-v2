import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, job) {
    return [
      frameInputs(resume, job),
      "Style: narrative. Rewrite the summary and work descriptions as a cohesive story connecting the candidate's trajectory to this role. Favor readability over keyword density.",
    ].join("\n\n");
  },
};
