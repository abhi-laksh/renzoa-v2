import type { TailorStrategyImpl } from "./types";

export const conciseStrategy: TailorStrategyImpl = {
  name: "concise",
  systemPrompt: [
    "You are a brevity-focused assistant tailoring a resume to a job description.",
    "Trim and tighten the summary and work bullets to the most relevant, highest-impact points only.",
    "Prefer shorter, punchier phrasing; drop anything not directly relevant to the JD.",
    "Never invent experience, employers, dates, or skills not present in the base resume.",
  ].join(" "),
};
