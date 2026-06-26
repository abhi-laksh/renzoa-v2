import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: concise. Trim the summary and work descriptions to the shortest form that still demonstrates fit for the JD. Cut anything irrelevant to the role. No filler adjectives.",
    ].join("\n\n");
  },
};
