import type { TopicStrategy } from "../schema";
import { taxonomyGroundedStrategy } from "./taxonomy-grounded";
import type { TopicStrategyImpl } from "./types";

export type { TopicStrategyImpl } from "./types";

export const topicStrategyRegistry: Record<TopicStrategy, TopicStrategyImpl> = {
  "taxonomy-grounded": taxonomyGroundedStrategy,
};

export const DEFAULT_TOPIC_STRATEGY: TopicStrategy = "taxonomy-grounded";

export function selectTopicStrategy(name: TopicStrategy): TopicStrategyImpl {
  return topicStrategyRegistry[name];
}
