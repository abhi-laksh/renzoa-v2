import type { ResumeRow, JobRow } from "../../../db/schema";

export type TailorStrategyKey = "ats-keyword" | "narrative" | "concise";

export interface TailorStrategyDef {
  key: TailorStrategyKey;
  buildPrompt(resume: ResumeRow, job: JobRow): string;
}
