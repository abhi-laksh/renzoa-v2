import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, job) {
    return [
      frameInputs(resume, job),
      "Strategy: concise / tight. Trim the resume to the most relevant experience. Remove entries unrelated to the role, shorten descriptions to 1-2 bullet points each. Prioritise brevity and signal-to-noise ratio.",
    ].join("\n\n");
  },
};