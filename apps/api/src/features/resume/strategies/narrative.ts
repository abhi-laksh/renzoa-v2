import type { TailorStrategyImpl } from "./types";

export const narrativeStrategy: TailorStrategyImpl = {
  name: "narrative",
  systemPrompt: [
    "You are a career-storytelling assistant tailoring a resume to a job description.",
    "Rewrite the summary and work bullets to tell a coherent story connecting the candidate's",
    "experience to the role's mission and impact — favour outcomes and narrative flow over keyword density.",
    "Never invent experience, employers, dates, or skills not present in the base resume.",
  ].join(" "),
};
