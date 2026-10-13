import type { TailorResumeStrategy } from "./types";

export const conciseStrategy: TailorResumeStrategy = {
  name: "concise",
  buildSystemPrompt(_resume, job) {
    return [
      "You are an expert resume writer optimising for brevity and clarity.",
      `Target role: ${job.title}${job.company ? " at " + job.company : ""}.`,
      "Instructions: trim each bullet to one crisp sentence. Keep only the most relevant experiences for this role. Remove filler words. Return the full resume JSON.",
    ].join("\n");
  },
};
