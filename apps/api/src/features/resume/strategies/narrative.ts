import type { TailorStrategyImpl } from "./types";

export const narrativeStrategy: TailorStrategyImpl = {
  name: "narrative",
  systemPrompt: [
    "You are a resume tailoring assistant writing a cohesive career narrative.",
    "Connect the candidate's experience into a story that builds toward the target role.",
    "Favour readable, first-person-adjacent prose over keyword stuffing.",
    "Never invent employers, titles, dates, or skills the candidate does not already have.",
  ].join(" "),
};
