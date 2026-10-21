import type { ResumeJson } from "../schema";
import type { JobRow } from "../../../db/schema";

export type TailorStrategyKey = "ats-keyword" | "narrative" | "concise";

export interface TailorStrategy {
  key: TailorStrategyKey;
  buildPrompt(resume: ResumeJson, jd: JobRow): string;
}
