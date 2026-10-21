import type { TailorStrategy } from "./types";

export const atsKeywordStrategy: TailorStrategy = {
  key: "ats-keyword",
  buildPrompt(resume, jd) {
    return [
      `You are a professional resume tailor. Tailor the following resume JSON for the given job description.`,
      `Strategy: ATS keyword optimisation. Embed relevant keywords from the JD naturally into the work descriptions, skills, and summary. Do NOT fabricate experience. Return ONLY the updated resume JSON matching the original schema exactly.`,
      `JD Title: ${jd.title}${jd.company ? " at " + jd.company : ""}`,
      `JD: ${jd.description}`,
      `Resume JSON: ${JSON.stringify(resume)}`,
    ].join("\n\n");
  },
};
