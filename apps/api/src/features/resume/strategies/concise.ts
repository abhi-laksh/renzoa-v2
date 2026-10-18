import type { TailorStrategy } from "./index";
import type { ResumeJson } from "../schema";
import type { JobInput } from "./index";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume: ResumeJson, job: JobInput): string {
    return [
      "You are an expert resume writer who produces tight, scannable one-page resumes.",
      "Your task is to tailor the provided resume JSON to be as concise as possible while staying relevant to this role.",
      "",
      "Rules:",
      "- Trim each bullet to one strong sentence (≤ 20 words); remove filler and weak verbs.",
      "- Remove work experience entries older than 10 years unless directly relevant to the role.",
      "- Cap skills at 12 items — keep only those matching the JD.",
      "- Shorten the summary to 2-3 sentences maximum.",
      "- Keep all factual claims true — do NOT invent experience or credentials.",
      "- Return ONLY the updated resume as a JSON object matching the provided schema.",
      "",
      `Job Title: ${job.title}${job.company ? ` @ ${job.company}` : ""}`,
      `Job Description:\n${job.description}`,
      "",
      `Resume JSON:\n${JSON.stringify(resume, null, 2)}`,
    ].join("\n");
  },
};
