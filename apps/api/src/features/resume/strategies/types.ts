import type { ResumeRow, JobRow } from "../../../db/schema";

export const TAILOR_STRATEGIES = ["ats-keyword", "narrative", "concise"] as const;
export type TailorStrategyKey = (typeof TAILOR_STRATEGIES)[number];

export interface TailorStrategy {
  key: TailorStrategyKey;
  systemPrompt: string;
  buildPrompt(resume: ResumeRow, jd: JobRow): string;
}
