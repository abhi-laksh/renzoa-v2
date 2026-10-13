import type { TailorResumeStrategy } from "./types";

export const narrativeStrategy: TailorResumeStrategy = {
  name: "narrative",
  buildSystemPrompt(_resume, job) {
    return [
      "You are an expert resume writer crafting a compelling career narrative.",
      `Target role: ${job.title}${job.company ? " at " + job.company : ""}.`,
      "Instructions: rewrite the summary and experience bullets to tell a cohesive story of progression toward this role. Emphasise impact, leadership, and growth. Use strong action verbs. Return the full resume JSON.",
    ].join("\n");
  },
};
