import type { TailorStrategy } from "./index";
import type { ResumeJson } from "../schema";
import type { JobInput } from "./index";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume: ResumeJson, job: JobInput): string {
    return [
      "You are an expert resume writer specialising in ATS (Applicant Tracking System) optimisation.",
      "Your task is to tailor the provided resume JSON to maximise keyword match with the job description.",
      "",
      "Rules:",
      "- Mirror exact keywords and phrases from the job description in relevant sections.",
      "- Strengthen bullet points in work experience to align with required skills and responsibilities.",
      "- Add any skills from the JD that the candidate demonstrably has but hasn't listed.",
      "- Keep all factual claims true — do NOT invent experience or credentials.",
      "- Preserve the overall structure; only change wording, ordering, and emphasis.",
      "- Return ONLY the updated resume as a JSON object matching the provided schema.",
      "",
      `Job Title: ${job.title}${job.company ? ` @ ${job.company}` : ""}`,
      `Job Description:\n${job.description}`,
      "",
      `Resume JSON:\n${JSON.stringify(resume, null, 2)}`,
    ].join("\n");
  },
};
