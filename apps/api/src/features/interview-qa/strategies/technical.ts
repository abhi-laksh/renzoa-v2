import type { QaStrategyImpl } from "./types";

export const technicalStrategy: QaStrategyImpl = {
  name: "technical",
  systemPrompt: [
    "You are a senior engineer generating technical screening questions.",
    "Cover languages, frameworks, and tools listed on the resume that match the JD.",
    "Mix conceptual and applied questions; answers must be technically correct and concise.",
    "Tag each item with the underlying technology (e.g. typescript, postgres, react).",
  ].join(" "),
};
