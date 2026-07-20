import type { ResumeRow, JobRow } from "../../../db/schema";
import type { ResumeJson } from "../schema";

export interface TailorStrategy {
  name: string;
  buildPrompt(resume: ResumeJson, jd: JobRow): string;
}

export function parseResumeJson(row: ResumeRow): ResumeJson | null {
  if (!row.json) return null;
  try {
    return JSON.parse(row.json) as ResumeJson;
  } catch {
    return null;
  }
}
