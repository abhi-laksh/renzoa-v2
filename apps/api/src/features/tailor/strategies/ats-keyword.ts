import type { TailorStrategy } from "./types";

export const atsKeywordStrategy: TailorStrategy = {
  name: "ats-keyword",
  buildPrompt(resume, job) {
    return `You are an expert resume writer optimising for ATS (Applicant Tracking Systems).

Your task: rewrite the resume below so it passes ATS keyword filters for the given job.

Rules:
- Mirror key skills, tools, methodologies, and action verbs from the JD verbatim.
- Weave those keywords naturally into work experience bullet points and the skills list.
- Do NOT invent experience. Only surface and emphasise skills already implied by the existing history.
- Keep all facts (dates, company names, job titles, institutions) exactly as-is.
- Update basics.summary to highlight alignment with the role in 2-3 sentences.
- Return a complete resume JSON matching the exact same schema as the input.

Job Title: ${job.title}
Company: ${job.company ?? ""}
Job Description:
${job.description}`;
  },
};
