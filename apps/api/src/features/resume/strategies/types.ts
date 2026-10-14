import type { ResumeRow, JobRow } from "../../../db/schema";

export interface TailorStrategy {
  name: string;
  buildPrompt(resume: ResumeRow, jd: JobRow): string;
}
