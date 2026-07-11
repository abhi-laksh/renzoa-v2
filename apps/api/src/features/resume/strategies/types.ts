import type { ResumeJson } from "../schema";
import type { JobRow } from "../../../db/schema";

export type StrategyKey = "ats-keyword" | "narrative" | "concise";

export interface TailorStrategy {
  key: StrategyKey;
  buildPrompt(resume: ResumeJson, jd: JobRow): string;
}
