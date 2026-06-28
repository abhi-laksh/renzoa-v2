import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, job) {
    return [
      frameInputs(resume, job),
      "Style: concise. Trim the summary to 2 sentences and rewrite work descriptions as terse, quantified bullet-style sentences. Keep only the most JD-relevant skills.",
    ].join("\n\n");
  },
};
