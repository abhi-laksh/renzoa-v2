import type { ResumeRow, JobRow } from "../../../db/schema";
import type { TailorStrategyKey } from "../schema";

export interface TailorStrategy {
  name: TailorStrategyKey;
  buildPrompt(resume: ResumeRow, jd: JobRow): string;
}
