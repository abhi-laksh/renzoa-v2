import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: ats-keyword. Mirror the JD's exact terminology (titles, tools, acronyms) into the summary and work descriptions wherever truthful. Add missing JD keywords as skills. Favor density over prose.",
    ].join("\n\n");
  },
};
