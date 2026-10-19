import type { ResumeRow, JobRow } from "../../../db/schema";
import type { TailorStrategyDef } from "./types";

export const atsKeywordStrategy: TailorStrategyDef = {
  key: "ats-keyword",
  buildPrompt(resume: ResumeRow, job: JobRow): string {
    const resumeData = resume.json ?? "{}";
    return [
      "You are an expert resume writer specialising in ATS optimisation.",
      "Rewrite the provided resume to maximise keyword match with the job description.",
      "Rules:",
      "- Mirror exact phrases and skills from the JD where they accurately describe the candidate.",
      "- Keep all facts truthful; do not invent experience.",
      "- Expand acronyms that appear in the JD.",
      "- Prioritise skills and tools mentioned in the JD.",
      "- Keep bullet points concise and quantified where possible.",
      "",
      `Job title: ${job.title}${job.company ? " @ " + job.company : ""}`,
      `Job description:\n${job.description}`,
      "",
      `Current resume JSON:\n${resumeData}`,
      "",
      "Return a complete, valid resume JSON matching the schema exactly.",
    ].join("\n");
  },
};
