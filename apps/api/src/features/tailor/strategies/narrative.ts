import type { TailorStrategy } from "./types";

export const narrativeStrategy: TailorStrategy = {
  name: "narrative",
  buildPrompt(resume, job) {
    return `You are an expert resume writer crafting a story-driven resume for human reviewers.

Your task: rewrite the resume below to tell a compelling narrative that positions the candidate as the ideal hire for this role.

Rules:
- Lead bullets with strong action verbs and quantified impact where evidence exists.
- Connect the candidate's career arc to the role's challenges and goals.
- Update basics.summary to open with a powerful positioning statement (2-3 sentences).
- Prioritise work entries most relevant to the job; trim irrelevant detail.
- Do NOT invent experience. Only surface and emphasise what already exists.
- Keep all facts (dates, company names, job titles, institutions) exactly as-is.
- Return a complete resume JSON matching the exact same schema as the input.

Job Title: ${job.title}
Company: ${job.company ?? ""}
Job Description:
${job.description}`;
  },
};
