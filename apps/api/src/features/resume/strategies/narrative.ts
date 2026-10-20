import type { ResumeRow, JobRow } from "../../../db/schema";
import type { TailorStrategyDef } from "./types";

export const narrativeStrategy: TailorStrategyDef = {
  key: "narrative",
  buildPrompt(resume: ResumeRow, job: JobRow): string {
    const resumeData = resume.json ?? "{}";
    return [
      "You are an expert resume writer who crafts compelling career narratives.",
      "Rewrite the provided resume with a storytelling approach that highlights career progression and impact.",
      "Rules:",
      "- Emphasise achievements and outcomes over responsibilities.",
      "- Use active, energetic language in bullet points.",
      "- Craft the summary as a compelling career narrative aligned with the role.",
      "- Connect dots between past experience and the target role.",
      "- Keep all facts truthful; do not invent experience.",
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
