import type { JobRow } from "../../../db/schema";
import type { ResumeJson, TailorStrategyKey } from "../schema";

export interface TailorStrategy {
  name: TailorStrategyKey;
  buildPrompt(resume: ResumeJson, job: JobRow): string;
}
