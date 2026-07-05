import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Strategy: concise one-page format. Trim each work entry to at most 3 bullet points. Remove projects and certifications that are not relevant to the role. Keep the skills array focused on the top 10 most relevant skills. Target a tight, scannable resume.",
    ].join("\n\n");
  },
};
