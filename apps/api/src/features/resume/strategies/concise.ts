import type { ResumeRow, JobRow } from "../../../db/schema";
import type { TailorStrategyDef } from "./types";

export const conciseStrategy: TailorStrategyDef = {
  key: "concise",
  buildPrompt(resume: ResumeRow, job: JobRow): string {
    const resumeData = resume.json ?? "{}";
    return [
      "You are an expert resume writer who specialises in tight, impactful one-page resumes.",
      "Rewrite the provided resume to be maximally concise while preserving all key information.",
      "Rules:",
      "- Each bullet point should be one sentence, under 15 words.",
      "- Remove redundant descriptions; keep only the strongest point per role.",
      "- Strip filler words and clichés.",
      "- The summary should be 2–3 sentences maximum.",
      "- Keep all facts truthful; do not invent experience.",
      "- Focus on what is most relevant to the target role.",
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
