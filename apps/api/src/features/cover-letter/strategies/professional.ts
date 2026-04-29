import type { CoverLetterStrategy } from "./types";
import { frameInputs } from "./frame";

export const professionalStrategy: CoverLetterStrategy = {
  name: "professional",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Tone: professional, formal, third-person-safe. 3-4 paragraphs. Reference 2-3 concrete achievements.",
    ].join("\n\n");
  },
};
