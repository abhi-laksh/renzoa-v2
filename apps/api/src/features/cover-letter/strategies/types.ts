import type { ResumeRow, JobRow } from "../../../db/schema";
import type { Tone } from "../schema";

export interface CoverLetterStrategy {
  name: Tone;
  buildPrompt(resume: ResumeRow, jd: JobRow): string;
}
