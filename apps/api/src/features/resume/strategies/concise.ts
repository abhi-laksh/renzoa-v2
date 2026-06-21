import type { TailorStrategy } from "./types";
import { frameInputs } from "./frame";

export const conciseStrategy: TailorStrategy = {
  name: "concise",
  buildPrompt(resume, jd) {
    return [
      frameInputs(resume, jd),
      "Style: concise. Trim filler, shorten descriptions to their highest-impact line. Prefer `replaceWork` edits that shorten `description`. Avoid unnecessary `addSkill` edits.",
    ].join("\n\n");
  },
};
