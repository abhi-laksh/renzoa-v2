import type { ResumeTailorStrategy } from "./types";
import { frameResumeInputs } from "./frame";

export const conciseStrategy: ResumeTailorStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameResumeInputs(resume, jd),
      "Strategy: concise and scannable.",
      "Cut to the most relevant 3-5 bullet points per role. Remove anything unrelated to the JD.",
      "Keep the summary under 3 sentences. Prefer short, punchy achievement statements.",
      "The goal: a recruiter should grasp the fit in under 30 seconds.",
    ].join("\n\n");
  },
};
