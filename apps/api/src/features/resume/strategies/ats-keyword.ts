import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, job) {
    return [
      frameInputs(resume, job),
      "Style: ATS-keyword. Mirror exact keywords and phrases from the JD into the summary, work descriptions, and skills wherever truthfully applicable. Prioritize keyword coverage over prose flair.",
    ].join("\n\n");
  },
};
