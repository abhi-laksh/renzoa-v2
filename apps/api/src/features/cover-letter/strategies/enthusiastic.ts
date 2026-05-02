import type { CoverLetterStrategy } from "./types";
import { frameInputs } from "./frame";

export const enthusiasticStrategy: CoverLetterStrategy = {
  name: "enthusiastic",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Tone: warm, energetic, first-person. 3 paragraphs. Convey genuine excitement; avoid hyperbole.",
    ].join("\n\n");
  },
};
