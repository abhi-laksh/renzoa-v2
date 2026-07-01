import type { ResumeRow, JobRow } from "../../../db/schema";
import type { TailorStrategy } from "../schema";

export interface ResumeTailorStrategy {
  name: TailorStrategy;
  buildPrompt(resume: ResumeRow, jd: JobRow): string;
}
