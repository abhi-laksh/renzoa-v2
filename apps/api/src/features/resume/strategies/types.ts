import type { ResumeJson } from "../schema";
import type { JobRow } from "../../../db/schema";

export const TAILOR_STRATEGIES = ["ats-keyword", "narrative", "concise"] as const;
export type TailorStrategyKey = (typeof TAILOR_STRATEGIES)[number];

export interface TailorStrategy {
  name: TailorStrategyKey;
  buildPrompt(resume: ResumeJson, jd: JobRow): string;
}
