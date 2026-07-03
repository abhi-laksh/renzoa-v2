import type { TailorStrategy } from "./types";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, job) {
    return `You are an expert resume writer producing a tight, one-page-targeted resume.

Your task: rewrite the resume below for maximum brevity while staying relevant to the role.

Rules:
- Cut each bullet to 10 words or fewer. Lead with impact, drop filler phrases.
- Remove work entries older than 10 years unless they are uniquely relevant.
- Limit skills to 8-12 of the most relevant to this job.
- Update basics.summary to a single punchy sentence (max 20 words).
- Do NOT invent experience. Only surface and emphasise what already exists.
- Keep all facts (dates, company names, job titles, institutions) exactly as-is.
- Return a complete resume JSON matching the exact same schema as the input.

Job Title: ${job.title}
Company: ${job.company ?? ""}
Job Description:
${job.description}`;
  },
};
