import type { QaStrategy } from "../schema";

export interface QaStrategyImpl {
  name: QaStrategy;
  systemPrompt: string;
}
