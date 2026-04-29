import type { TopicStrategyImpl } from "./types";

export const taxonomyGroundedStrategy: TopicStrategyImpl = {
  name: "taxonomy-grounded",
  systemPrompt: [
    "You are an interview prep assistant extracting concept/topic strings.",
    "Anchor topics to a stable engineering taxonomy (languages, frameworks,",
    "data stores, distributed-systems concepts, soft skills).",
    "Output canonical short noun phrases (e.g. 'react hooks', 'event sourcing').",
    "Deduplicate and avoid full sentences.",
  ].join(" "),
};
