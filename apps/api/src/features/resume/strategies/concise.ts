import type { TailorResumeStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const conciseStrategy: TailorResumeStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: Concise — tight, scannable resume.",
      "Rules: Shorten the summary to 1-2 sentences. Trim work descriptions to 2-3 bullet points each (≤120 chars per bullet). Drop any skills not relevant to the JD. Keep all dates, employers, and titles unchanged. Do not fabricate any experience.",
    ].join("\n\n");
  },
};
