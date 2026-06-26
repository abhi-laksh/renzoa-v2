import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: concise. Trim verbosity aggressively. Keep only the most relevant, highest-signal, quantified achievements that map to the job description. Prefer short, scannable bullet points and drop low-value detail. Do not remove truthful core facts (employers, titles, dates).",
    ].join("\n\n");
  },
};
