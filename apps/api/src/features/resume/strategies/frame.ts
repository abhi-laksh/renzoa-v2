import type { ResumeJson } from "../schema";
import type { JobRow } from "../../../db/schema";

export function frameInputs(resume: ResumeJson, jd: JobRow): string {
  return [
    `Resume JSON:\n${JSON.stringify(resume)}`,
    `Job: ${jd.title}${jd.company ? ` @ ${jd.company}` : ""}`,
    `Job Description:\n${jd.description}`,
    "Return ONLY a valid JSON object matching the resume schema. No markdown, no extra text.",
  ].join("\n\n");
}
