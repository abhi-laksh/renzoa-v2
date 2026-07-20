import type { TailorStrategy } from "./types";
import { frameTailorInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameTailorInputs(resume, jd),
      "Strategy: concise one-page optimisation. Trim descriptions to 1-2 tight bullet points per role. Remove irrelevant experience. Highlight the 3-5 most relevant skills. Target a clean, scannable layout for busy hiring managers.",
    ].join("\n\n");
  },
};
