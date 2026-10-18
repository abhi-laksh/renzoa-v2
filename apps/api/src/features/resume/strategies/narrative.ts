import type { TailorStrategy } from "./index";
import type { ResumeJson } from "../schema";
import type { JobInput } from "./index";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume: ResumeJson, job: JobInput): string {
    return [
      "You are an expert resume writer who crafts compelling, story-driven career narratives.",
      "Your task is to tailor the provided resume JSON so it tells a coherent story aligned with this role.",
      "",
      "Rules:",
      "- Rewrite the summary to position the candidate as the natural choice for this specific role.",
      "- Use impact-focused, narrative bullet points (situation → action → result format where possible).",
      "- Emphasise career progression and transferable skills relevant to the job.",
      "- Keep all factual claims true — do NOT invent experience or credentials.",
      "- Preserve the overall structure; focus changes on summary, bullet points, and skills ordering.",
      "- Return ONLY the updated resume as a JSON object matching the provided schema.",
      "",
      `Job Title: ${job.title}${job.company ? ` @ ${job.company}` : ""}`,
      `Job Description:\n${job.description}`,
      "",
      `Resume JSON:\n${JSON.stringify(resume, null, 2)}`,
    ].join("\n");
  },
};
