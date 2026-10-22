import type { TailorStrategy } from "./types";

export const conciseStrategy: TailorStrategy = {
  key: "concise",
  buildPrompt(resume, jd) {
    return [
      `You are a professional resume tailor. Tailor the following resume JSON for the given job description.`,
      `Strategy: Concise / one-page. Trim each work description to 1-2 bullet points max. Remove irrelevant roles or sections. Preserve the most impactful achievements. Do NOT fabricate experience. Return ONLY the updated resume JSON matching the original schema exactly.`,
      `JD Title: ${jd.title}${jd.company ? " at " + jd.company : ""}`,
      `JD: ${jd.description}`,
      `Resume JSON: ${JSON.stringify(resume)}`,
    ].join("\n\n");
  },
};
