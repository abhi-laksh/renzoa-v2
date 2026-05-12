import type { TopicStrategy } from "../schema";

export interface TopicStrategyImpl {
  name: TopicStrategy;
  systemPrompt: string;
}
