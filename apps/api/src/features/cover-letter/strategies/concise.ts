import type { CoverLetterStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: CoverLetterStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Tone: concise. Under 180 words. 2 paragraphs. One quantified achievement.",
    ].join("\n\n");
  },
};
