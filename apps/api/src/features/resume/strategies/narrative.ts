import type { TailorStrategy } from "./types";

export const narrativeStrategy: TailorStrategy = {
  key: "narrative",
  buildPrompt(resume, jd) {
    return [
      `You are a professional resume tailor. Tailor the following resume JSON for the given job description.`,
      `Strategy: Narrative storytelling. Rewrite work descriptions to tell a compelling achievement story aligned with the role. Use impact-first language (CAR: Context, Action, Result). Do NOT fabricate experience. Return ONLY the updated resume JSON matching the original schema exactly.`,
      `JD Title: ${jd.title}${jd.company ? " at " + jd.company : ""}`,
      `JD: ${jd.description}`,
      `Resume JSON: ${JSON.stringify(resume)}`,
    ].join("\n\n");
  },
};
