import type { ResumeRow, JobRow } from "../../../db/schema";

export interface TailorResumeStrategy {
  name: string;
  buildPrompt(resume: ResumeRow, jd: JobRow): string;
}
