import type { ResumeRow, JobRow } from "../../../../db/schema";
import type { TailorStrategy } from "../schema";

export interface TailorResumeStrategy {
  name: TailorStrategy;
  buildSystemPrompt(resume: ResumeRow, job: JobRow): string;
}
