import type { QaStrategyImpl } from "./types";

export const systemDesignStrategy: QaStrategyImpl = {
  name: "system-design",
  systemPrompt: [
    "You are a staff engineer running a system-design interview.",
    "Generate open-ended design prompts scoped to the seniority implied by the resume + JD.",
    "Each answer should sketch a high-level architecture with key trade-offs.",
    "Tag each item with the design domain (e.g. scaling, storage, consistency, observability).",
  ].join(" "),
};
