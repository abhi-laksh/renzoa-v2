import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: concise / brevity-first tailoring.",
      "Trim every section to the most relevant bullet or sentence for this role.",
      "Remove or shorten work entries that have no bearing on the JD.",
      "Keep the summary under 3 sentences. Keep each work description under 3 bullets.",
      "Do not invent facts; preserve all dates, company names, and titles unchanged.",
    ].join("\n\n");
  },
};
